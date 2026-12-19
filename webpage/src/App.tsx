import { FormEvent, useEffect, useRef, useState } from "react";
import CookieConsent, { getCookieConsentValue, resetCookieConsentValue } from "react-cookie-consent";
import {
  ArrowDownRight,
  ArrowRight,
  Bluetooth,
  CheckCircle,
  CircleNotch,
  ClipboardText,
  Code,
  Cpu,
  Desktop,
  Fingerprint,
  Factory,
  HardDrives,
  Keyboard,
  Lightning,
  LockKey,
  ShieldCheck,
  Terminal,
  Warning,
  X,
} from "@phosphor-icons/react";
import { disableGoogleAnalytics, enableGoogleAnalytics } from "./analytics";
import { brand } from "./brand";
import productHero from "./assets/airgap-paste-hero.webp";
import productHero480 from "./assets/airgap-paste-hero-480.webp";
import productHero960 from "./assets/airgap-paste-hero-960.webp";
import transferMark from "./assets/airgap-transfer-mark.webp";
import "./styles.css";

type FormStatus = "idle" | "submitting" | "success" | "error";

const waitlistEndpoint = import.meta.env.VITE_WAITLIST_ENDPOINT || "/waitlist";
const analyticsConsentCookie = "airgap-analytics-consent";
const editorUrl = import.meta.env.DEV ? "/editor.html" : "https://airgap-paste-editor.web.app/";

function WaitlistForm({ compact = false }: { compact?: boolean }) {
  const [status, setStatus] = useState<FormStatus>("idle");
  const [message, setMessage] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const consent = formData.get("consent") === "on";
    const website = String(formData.get("website") || "");

    if (!email || !consent) {
      setStatus("error");
      setMessage("Enter a valid email and confirm consent to join.");
      emailRef.current?.focus();
      return;
    }

    setStatus("submitting");
    setMessage("");

    try {
      const { getWaitlistToken } = await import("./firebase");
      const appCheckToken = await getWaitlistToken();

      const response = await fetch(waitlistEndpoint, {
        method: "POST",
        signal: AbortSignal.timeout(20_000),
        headers: {
          "Content-Type": "application/json",
          ...(appCheckToken ? { "X-Firebase-AppCheck": appCheckToken } : {}),
        },
        body: JSON.stringify({
          email,
          consent,
          website,
          source: "airgap-paste-landing-page",
          utm: Object.fromEntries(
            ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"]
              .map((key) => [key, new URLSearchParams(window.location.search).get(key)])
              .filter(([, value]) => value),
          ),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");

      setStatus("success");
      setMessage("You’re on the list. We’ll share early access first.");
      form.reset();
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <form className={`waitlist-form ${compact ? "waitlist-form--compact" : ""}`} onSubmit={submit} noValidate>
      <label className="sr-only" htmlFor={compact ? "email-bottom" : "email-hero"}>Email address</label>
      <input ref={emailRef} id={compact ? "email-bottom" : "email-hero"} name="email" type="email" autoComplete="email" placeholder="you@company.com" required />
      <input className="trap-field" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button type="submit" disabled={status === "submitting"}>
        {status === "submitting" ? <CircleNotch className="spin" size={20} /> : compact ? "Join waitlist" : "Get Early Access"}
        {status !== "submitting" && <ArrowRight size={18} weight="bold" />}
      </button>
      <label className="consent">
        <input name="consent" type="checkbox" required />
        <span>I agree to receive prototype updates and launch pricing by email.</span>
      </label>
      <p className={`form-message form-message--${status}`} role="status" aria-live="polite">{message}</p>
    </form>
  );
}

function LandingPage() {
  const [isProductPreviewOpen, setIsProductPreviewOpen] = useState(false);
  const [cookieBannerRevision, setCookieBannerRevision] = useState(0);
  const [interactiveStep, setInteractiveStep] = useState<0 | 1 | 2 | 3>(0);
  const [typed, setTyped] = useState(0);
  const example = "systemctl status nginx";
  useEffect(() => {
    if (interactiveStep !== 2) return;
    if (typed >= example.length) { setInteractiveStep(3); return; }
    const timer = window.setTimeout(() => setTyped(n => n + 1), 65);
    return () => clearTimeout(timer);
  }, [interactiveStep, typed]);
  const closePreviewRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onHashChange = () => document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth" });
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (getCookieConsentValue(analyticsConsentCookie) === "accepted") enableGoogleAnalytics();
    else disableGoogleAnalytics();
  }, []);

  useEffect(() => {
    if (!isProductPreviewOpen) return;
    closePreviewRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsProductPreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isProductPreviewOpen]);

  function openCookieSettings() {
    disableGoogleAnalytics();
    resetCookieConsentValue(analyticsConsentCookie);
    setCookieBannerRevision((revision) => revision + 1);
  }

  return (
    <main>
      <header className="nav-shell">
        <a className="wordmark" href="#top" aria-label={`${brand.name} home`}><img src={transferMark} alt="" />AirGap <span>Paste</span></a>
        <nav aria-label="Primary navigation">
          <a href="#workflow">How it works</a>
          <a href="#use-cases">Use cases</a>
          <a href="#specs">Compatibility</a>
          <a href="#safety">Safety</a>
          <a href="#faq">FAQ</a>
        </nav>
        <a className="nav-cta" href={editorUrl}>Open editor <ArrowDownRight size={16} /></a>
      </header>

      <section id="top" className="hero section-shell">
        <div className="hero-copy">
          <p className="eyebrow"><span /> Working prototype · Early access</p>
          <h1>Paste where <span>Ctrl+V</span> doesn’t work.</h1>
          <p className="hero-lede">Plug AirGap Paste into the other computer’s USB port. Send text from your phone or laptop over Bluetooth. Tap SEND and it types like a keyboard.</p>
          <div className="hero-links"><a href="#workflow">See how it works <ArrowRight size={16}/></a><a href="#waitlist">Get early access</a></div>
        </div>
        <button className="hero-visual" type="button" aria-label="Open an enlarged AirGap Paste prototype render" onClick={() => setIsProductPreviewOpen(true)}>
          <img src={productHero960} srcSet={`${productHero480} 480w, ${productHero960} 960w, ${productHero} 1698w`} sizes="(max-width: 760px) calc(100vw - 32px), 55vw" width={1698} height={926} fetchPriority="high" alt="AirGap Paste desktop controller with a broad milky-white sculpted SEND button, continuous green halo, silky-black lower enclosure, Bluetooth to USB mark, and embossed AIRGAP PASTE name." />
          <div className="visual-label visual-label--top">Prototype render<br /><strong>Ø 68 × 28 mm · Sculpted 3D Printed</strong></div>
          <div className="visual-label visual-label--bottom"><span className="status-dot status-dot--green status-dot--pulse" /> Green Halo · Blinks when ready to press</div>
          <span className="visual-expand">Click to enlarge</span>
        </button>
        <div className="hero-conversion">
          <ul className="hero-signals" aria-label="Key product principles">
            <li><LockKey size={17} /> Target can stay offline</li>
            <li><Keyboard size={17} /> No target app</li>
            <li><Fingerprint size={17} /> Physical SEND button</li>
          </ul>
          <p className="hero-conversion__label">Hear when the first units are available</p>
          <WaitlistForm />
          <p className="fine-print">Free waitlist. No payment or commitment.</p>
        </div>
      </section>

      {isProductPreviewOpen && (
        <div className="product-preview" role="dialog" aria-modal="true" aria-label="Enlarged AirGap Paste prototype render" onMouseDown={() => setIsProductPreviewOpen(false)}>
          <div className="product-preview__content" onMouseDown={(event) => event.stopPropagation()}>
            <button ref={closePreviewRef} className="product-preview__close" type="button" onClick={() => setIsProductPreviewOpen(false)} aria-label="Close enlarged render"><X size={22} /></button>
            <img src={productHero} alt="Enlarged render of AirGap Paste with its broad milky-white SEND button, continuous green halo, silky-black base, Wi-Fi-to-USB mark, and embossed AIRGAP PASTE name." />
            <p>AirGap Paste desktop controller · Ø 68 × 28 mm sculpted 3D-printed enclosure with an illuminated halo SEND button</p>
          </div>
        </div>
      )}

      <section id="workflow" className="transfer-story section-shell" aria-labelledby="transfer-story-heading">
        <div className="transfer-story__heading">
          <div><p className="section-kicker">Interactive demo · Simulation</p><h2 id="transfer-story-heading">One command, two computers.</h2></div>
          <p>Try a server status check. Queue the command, focus the target window and tap SEND. You decide when to press Enter.</p>
        </div>

        <div className="transfer-interactive-bar">
          <button
            type="button"
            className={`transfer-demo-btn ${interactiveStep > 0 ? "transfer-demo-btn--active" : ""}`}
            disabled={interactiveStep === 2} onClick={() => { setTyped(0); setInteractiveStep(interactiveStep === 1 ? 2 : 1); }}
          >
            {interactiveStep === 0 && <><Lightning size={16} weight="fill" /> Queue sample command</>}
            {interactiveStep === 1 && <><Fingerprint size={16} weight="fill" /> Simulate SEND</>}
            {interactiveStep === 2 && <><CircleNotch className="spin" size={16} /> Typing…</>}
            {interactiveStep === 3 && <><CheckCircle size={16} weight="fill" /> Replay demo</>}
          </button>
          <span className="transfer-interactive-hint">
            {interactiveStep === 0 && "Start here. No hardware needed."}
            {interactiveStep === 1 && "Ready. Choose the target window before pressing SEND."}
            {interactiveStep === 2 && "The USB keyboard types into the active window."}
            {interactiveStep === 3 && "Typed. Check the command before pressing Enter."}
          </span>
        </div>

        <figure className={`transfer-map transfer-map--step-${interactiveStep}`}>
          <article className="transfer-node transfer-node--source">
            <div className="transfer-node__top"><Code size={24} weight="thin" /><span>SOURCE</span></div>
            <strong>Review the command</strong>
            <div className="transfer-code"><i>{example}</i></div>
            <small>Phone or workstation</small>
          </article>

          <div className="transfer-link transfer-link--bluetooth" aria-hidden="true">
            <span className="transfer-link__track"><i className="transfer-packet" /></span>
            <Bluetooth size={24} weight="thin" />
            <small>Bluetooth text</small>
          </div>

          <article className="transfer-node transfer-node--device">
            <div className="transfer-device-image"><img src={productHero480} width={480} height={262} loading="lazy" decoding="async" alt="AirGap Paste prototype render between an online source and an isolated computer." /></div>
            <div className="transfer-node__top"><span>AIRGAP PASTE</span><em>{["Idle","Ready","Typing","Done"][interactiveStep]}</em></div>
            <strong>Press SEND</strong>
            <span className="transfer-confirm"><Fingerprint size={18} /> Physical confirmation</span>
          </article>

          <div className="transfer-link transfer-link--usb" aria-hidden="true">
            <span className="transfer-link__track"><i className="transfer-packet" /></span>
            <Keyboard size={24} weight="thin" />
            <small>USB keyboard</small>
          </div>

          <article className="transfer-node transfer-node--target">
            <div className="transfer-node__top"><Desktop size={24} weight="thin" /><span>ISOLATED PC</span></div>
            <strong>Text appears here</strong>
            <div className="transfer-terminal" aria-hidden="true"><i>$ {example.slice(0, typed)}</i><b /></div>
            <small>No internet required</small>
          </article>
          <figcaption>Reviewed text only · no cloud path to the target · no custom driver</figcaption>
        </figure>
      </section>

      <section id="use-cases" className="use-cases section-shell" aria-labelledby="use-cases-heading">
        <div className="use-cases__intro">
          <div><p className="section-kicker">Use cases</p><h2 id="use-cases-heading">Skip the retyping.</h2></div>
          <p>Take a command from a runbook or a configuration from your laptop to a console with no shared clipboard.</p>
        </div>
        <div className="use-cases__grid">
          <article>
            <HardDrives size={30} weight="thin" />
            <span>01</span>
            <h3>Homelabs & servers</h3>
            <p>Type a long network configuration into a mini PC or Raspberry Pi during first setup.</p>
          </article>
          <article>
            <Terminal size={30} weight="thin" />
            <span>02</span>
            <h3>VM consoles</h3>
            <p>Plug into the computer running your Proxmox or KVM viewer. Focus the console and check that it accepts keyboard input.</p>
          </article>
          <article>
            <LockKey size={30} weight="thin" />
            <span>03</span>
            <h3>Recovery & field service</h3>
            <p>Bring a diagnostic command from your phone to a recovery screen without installing an app on the target.</p>
          </article>
          <article>
            <ShieldCheck size={30} weight="thin" />
            <span>04</span>
            <h3>Isolated labs & maintenance</h3>
            <p>Review an AI-generated script on your online laptop. Type it into a blank editor on an approved workstation on an offline LAN.</p>
          </article>
        </div>
        <p className="use-cases__policy"><ShieldCheck size={18} /> Use only where local policy permits Bluetooth accessories and external USB keyboards.</p>
      </section>

      <section id="specs" className="compat section-shell">
        <p className="section-kicker">Compatibility</p><h2>Will it work with my setup?</h2>
        <dl>{[
          ["Sending device", "Use a Bluetooth laptop or Android phone with Web Bluetooth in Chrome or Edge. Check support in the editor before ordering. Safari and iPhone are outside the current support list."],
          ["Receiving computer", "Requires USB keyboard input. Prototype tested on Windows, macOS and Linux. Check VM focus and USB permissions first."],
          ["Keyboard layout", "Use US QWERTY for ASCII. Run the keyboard test in a blank editor to check symbols. Unicode requires additional OS input settings."],
          ["Transfer limits", "Up to 16 KB of text. Single-line commands do not add Enter. No file transfer or screen sharing."]
        ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
        <a className="text-link" href={editorUrl}>Try the simulator or check your browser <ArrowRight size={17}/></a>
      </section>

      <section id="safety" className="safety section-shell" aria-labelledby="safety-heading">
        <div className="safety-title"><p className="section-kicker">Safety</p><h2 id="safety-heading">Before you press SEND</h2></div>
        <div className="safety-grid">
          <article><Code size={27} /><h3>Queued, not immediate</h3><p>Focus the correct window. Tap SEND to type and tap again to stop. The latest firmware expires queued text after 60 seconds.</p></article>
          <article><Keyboard size={27} /><h3>No automatic Enter</h3><p>Single-line commands type without appending Enter. You remain in control of execution.</p></article>
          <article><Warning size={27} /><h3>Scripts need context</h3><p>Line breaks can execute commands in a terminal. Use a text editor or a reviewed shell workflow.</p></article>
          <article><CheckCircle size={27} /><h3>Pair in a trusted place</h3><p>Bluetooth carries text into the USB keyboard. First pairing cannot independently verify device identity. Avoid passwords, private keys and recovery phrases.</p></article>
        </div>
      </section>

      <section id="faq" className="faq section-shell" aria-labelledby="faq-heading">
        <div><p className="section-kicker">FAQ</p><h2 id="faq-heading">Common questions</h2></div>
        <div className="faq-list">
          <details><summary>How much will it cost?</summary><p>Pricing and shipping dates are pending field tests and production quotes. Joining the waitlist is free.</p></details>
          <details><summary>What’s inside?</summary><p>ESP32-S3, Bluetooth LE input and USB HID keyboard output. The firmware checks transfer length and SHA-256 before accepting a physical SEND.</p></details>
          <details><summary>Is AirGap Paste a finished product?</summary><p>Not yet. AirGap Paste is in active prototype testing and this is a pre-launch waitlist. The enclosure shown is the intended Ø 68 × 28 mm precision 3D-printed desktop controller with a removable milky-white halo SEND button, embossed AIRGAP PASTE name, and silky-black lower enclosure.</p></details>
          <details><summary>Does it automatically run a command?</summary><p>Command mode types one line without appending Enter. In Text mode each line break sends Enter and can run a command immediately.</p></details>
          <details><summary>Does the target computer need a driver?</summary><p>No custom driver is intended on the target computer. AirGap Paste is being designed to appear as a standard USB HID keyboard, using the keyboard support already built into the operating system.</p></details>
          <details><summary>Can it transfer multi-line scripts?</summary><p>That is an intended workflow for text editors and reviewed shell inputs. Because a line break may execute a terminal command, the focused application and process remain your responsibility.</p></details>
          <details><summary>Can it type accented or other Unicode characters?</summary><p>The current prototype has been tested on Linux and macOS. For macOS, add and select the Unicode Hex Input source before transferring Unicode text; the app shows this setup hint when macOS is selected.</p></details>
        </div>
      </section>

      <section id="waitlist" className="waitlist section-shell" aria-labelledby="waitlist-heading">
        <div><p className="section-kicker">Availability</p><h2 id="waitlist-heading">Get launch pricing and release updates.</h2></div>
        <WaitlistForm compact />
      </section>

      <footer>
        <a className="wordmark" href="#top"><img src={transferMark} alt="" />AirGap <span>Paste</span></a>
        <p>Prototype hardware for deliberate offline text transfer.</p>
        <a href="/privacy.html">Privacy</a>
        <button className="footer-button" type="button" onClick={openCookieSettings}>Cookie settings</button>
        <p>© {new Date().getFullYear()} AirGap Paste</p>
      </footer>

      <CookieConsent
        key={cookieBannerRevision}
        cookieName={analyticsConsentCookie}
        cookieValue="accepted"
        declineCookieValue="rejected"
        setDeclineCookie
        enableDeclineButton
        buttonText="Accept analytics"
        declineButtonText="Decline analytics"
        onAccept={() => enableGoogleAnalytics()}
        onDecline={() => disableGoogleAnalytics()}
        disableStyles
        location="bottom"
        expires={180}
        sameSite="Lax"
        containerClasses="airgap-cookie-banner"
        contentClasses="airgap-cookie-content"
        buttonWrapperClasses="airgap-cookie-actions"
        buttonClasses="airgap-cookie-accept"
        declineButtonClasses="airgap-cookie-decline"
        ariaAcceptLabel="Accept analytics cookies"
        ariaDeclineLabel="Decline analytics cookies"
      >
        <span className="section-kicker">Privacy choice</span>
        <strong>Allow anonymous analytics?</strong>
        <span>Analytics is off by default. With permission, we measure aggregate visits only—no ads or personalised signals. <a href="/privacy.html">Privacy &amp; cookies</a></span>
      </CookieConsent>
    </main>
  );
}

export default LandingPage;
