import { clearSavedPairing as resetKeys, savePairingToken as seedPairing } from "./pairing";
import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@uiw/react-codemirror", () => ({
  default: ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
    <textarea aria-label="Transfer text" value={value} onChange={(event) => onChange(event.target.value)} />
  ),
}));

import EditorApp from "./EditorApp";

afterEach(() => { cleanup(); resetKeys(); localStorage.clear(); });

describe("EditorApp", () => {
  it("preserves the editor text when switching syntax language", () => {
    render(<EditorApp />);
    const editor = screen.getByRole("textbox", { name: "Transfer text" });
    fireEvent.change(editor, { target: { value: '{"reviewed": true}' } });
    const language = screen.getByLabelText("Syntax language");
    fireEvent.change(language, { target: { value: "json" } });
    expect(editor).toHaveValue('{"reviewed": true}');
    expect(language).toHaveValue("json");
  });

  it("offers separate command and text transfer types", () => {
    render(<EditorApp />);
    const format = screen.getByLabelText("Transfer type");
    expect(format).toHaveValue("command");
    expect(screen.getByText(/not automatically submitted/)).toBeInTheDocument();
    fireEvent.change(format, { target: { value: "text" } });
    expect(screen.getByText(/line breaks and tabs/)).toBeInTheDocument();
  });

  it("displays validation error without resetting connected state", async () => {
    render(<EditorApp />);
    const connectSimBtn = screen.getByRole("button", { name: "Run simulator" });
    fireEvent.click(connectSimBtn);
    expect(await screen.findByRole("button", { name: "Queue transfer" })).toBeInTheDocument();

    const editor = screen.getByRole("textbox", { name: "Transfer text" });
    fireEvent.change(editor, { target: { value: "echo hello\necho world" } });

    const queueBtn = screen.getByRole("button", { name: "Queue transfer" });
    fireEvent.click(queueBtn);

    expect(await screen.findByText(/Commands must be one line of printable text/)).toBeInTheDocument();
    // Device is still connected and queue button remains accessible:
    expect(screen.getByRole("button", { name: "Queue transfer" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Connect AirGap Paste" })).not.toBeInTheDocument();
  });

  it("disconnects cleanly without triggering an error", async () => {
    render(<EditorApp />);
    const connectSimBtn = screen.getByRole("button", { name: "Run simulator" });
    fireEvent.click(connectSimBtn);
    expect(await screen.findByRole("button", { name: "Disconnect device" })).toBeInTheDocument();

    const disconnectBtn = screen.getByRole("button", { name: "Disconnect device" });
    fireEvent.click(disconnectBtn);

    expect(await screen.findByRole("button", { name: "Connect AirGap Paste" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("allows forgetting a paired device", async () => {
    seedPairing( "0123456789abcdef0123456789abcdef", "test");
    render(<EditorApp />);

    const forgetBtn = screen.getByRole("button", { name: "Forget paired device" });
    expect(forgetBtn).toBeInTheDocument();

    fireEvent.click(forgetBtn);
    await waitFor(() => {
      expect(localStorage.getItem("airgap_pairing_token")).toBeNull();
      expect(screen.queryByRole("button", { name: "Forget paired device" })).not.toBeInTheDocument();
    });
    expect(screen.getByText(/Paired device forgotten/)).toBeInTheDocument();
  });

  it("launches simulator from the onboarding callout", async () => {
    render(<EditorApp />);
    const calloutBtn = screen.getByRole("button", { name: /Launch interactive simulator/i });
    expect(calloutBtn).toBeInTheDocument();

    fireEvent.click(calloutBtn);
    expect(await screen.findByRole("button", { name: "Queue transfer" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Launch interactive simulator/i })).not.toBeInTheDocument();
  });

  it("shows a locked review summary before simulator confirmation", async () => {
    render(<EditorApp />);
    fireEvent.click(screen.getByRole("button", { name: "Run simulator" }));
    fireEvent.click(await screen.findByRole("button", { name: "Queue transfer" }));

    expect(await screen.findByRole("button", { name: "Simulate physical confirmation" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Reviewed transfer summary" })).toHaveTextContent("systemctl status nginx");
    fireEvent.change(screen.getByRole("textbox", { name: "Transfer text" }), { target: { value: "changed after queue" } });
    expect(screen.getByRole("region", { name: "Reviewed transfer summary" })).toHaveTextContent("systemctl status nginx");
    expect(screen.getByText(/This will simulate typing the reviewed text/i)).toBeInTheDocument();
  });

  it("requires fresh consent after editing text with control keys", async () => {
    render(<EditorApp />);
    fireEvent.click(screen.getByText("Run simulator"));
    const queue = await screen.findByText("Queue transfer");
    fireEvent.change(screen.getByLabelText("Transfer type"), {target: {value:"text"}});
    const editor = screen.getByLabelText("Transfer text");
    fireEvent.change(editor, {target: {value:"first\nsecond\tvalue"}});
    expect(queue).toBeDisabled();
    fireEvent.click(screen.getByLabelText(/I reviewed these keystrokes/));
    expect(queue).toBeEnabled();
    fireEvent.change(editor, {target: {value:"other\ntext"}});
    expect(queue).toBeDisabled();
  });
});
