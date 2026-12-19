import { encoder, randomHex } from "./transfer-protocol";

export const CLIENT_ID_KEY = "airgap_client_id";
export const PAIRED_TOKEN_KEY = "airgap_pairing_token";
type Credential = string | CryptoKey;
const sessions = new Map<string, Credential>();
let clientId = "";
export function getOrCreateClientId() {
  return clientId ||= randomHex(8);
}
export function getSavedPairingToken(id?: string): Credential | null {
  return (id ? sessions.get(id) : sessions.values().next().value) ?? null;
}
export function savePairingToken(token: string, id: string) {
  if (!id || id.length > 512 || !/^[0-9a-f]{32}$/.test(token)) throw new Error("The device returned an invalid pairing key.");
  sessions.set(id, token);
}
export function clearSavedPairing(id?: string) {
  if (id) sessions.delete(id);
  else sessions.clear();
}

type RecordKey = { id: string; client: string; key: CryptoKey };
async function stored(action: "read" | "save" | "delete", record?: RecordKey) {
  return new Promise<RecordKey | undefined>((resolve, reject) => {
    const open = indexedDB.open("airgap-device", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("keys");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("keys", action === "read" ? "readonly" : "readwrite");
      const store = tx.objectStore("keys");
      const request = action === "read" ? store.get("paired") :
        action === "save" ? store.put(record, "paired") : store.delete("paired");
      tx.oncomplete = () => { db.close(); resolve(action === "read" ? request.result : undefined); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}
export async function restorePairing() {
  if (!globalThis.indexedDB) return;
  const entry = await stored("read");
  if (entry && !entry.key.extractable && entry.key.type === "secret" && /^[0-9a-f]{16}$/.test(entry.client)) {
    clientId = entry.client;
    sessions.set(entry.id, entry.key);
  }
}
export async function rememberPairing() {
  const [id, token] = sessions.entries().next().value ?? [];
  if (!id || !token) throw new Error("Connect a device first.");
  const key = typeof token === "string" ? await crypto.subtle.importKey("raw", encoder.encode(token),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]) : token;
  await stored("save", { id, key, client: getOrCreateClientId() });
  sessions.set(id, key);
}
export async function forgetPersistentPairing() {
  if (globalThis.indexedDB) await stored("delete");
  clearSavedPairing();
  clientId = "";
}
