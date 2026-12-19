import { useEffect, useRef, useState } from "react";
import { ArrowClockwise, ArrowRight, Bluetooth, CheckCircle, HandTap, Keyboard, Laptop, Terminal } from "@phosphor-icons/react";
import device from "./assets/airgap-paste-hero-480.webp";
import "./transfer-demo.css";

const command = "systemctl status nginx";
const hints = {
  idle: "Start on the laptop. Queue the sample command to send it over Bluetooth.",
  sending: "Sending the command to AirGap Paste over Bluetooth…",
  ready: "The command is on the device. Focus the target window, then tap SEND.",
  typing: "AirGap Paste is typing through USB, one character at a time.",
  done: "The command is typed. Check it before pressing Enter yourself.",
};

function Path({ wireless = false, active }: { wireless?: boolean; active: boolean }) {
  return <div className="demo-path" data-active={active}>
    {wireless ? <Bluetooth size={20}/> : <Keyboard size={20}/>}
    <span>{wireless ? "Bluetooth" : "USB"}</span><i/>
  </div>;
}

export default function TransferDemo() {
  const [phase, setPhase] = useState<keyof typeof hints>("idle");
  const [count, setCount] = useState(0);
  const send = useRef<HTMLButtonElement>(null);
  const start = useRef<HTMLButtonElement>(null);
  const ready = phase === "ready";
  const done = phase === "done";

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (phase === "sending") {
      const timer = window.setTimeout(() => setPhase("ready"), reduced ? 0 : 850);
      return () => clearTimeout(timer);
    }
    if (phase === "typing") {
      if (reduced || count === command.length) {
        setCount(command.length);
        setPhase("done");
        return;
      }
      const timer = window.setTimeout(() => setCount(n => n + 1), 75);
      return () => clearTimeout(timer);
    }
    if (phase === "ready" && document.activeElement === start.current) send.current?.focus({ preventScroll: true });
  }, [phase, count]);

  return <section id="workflow" className="demo section-shell" aria-labelledby="demo-heading" data-phase={phase}>
    <div className="demo-intro">
      <div><p className="section-kicker">Interactive simulation</p>
        <h2 id="demo-heading">One command,<br/>two computers.</h2></div>
      <p>Imagine your server console won’t let you paste. Try moving a command from your laptop to the server without retyping it. No hardware needed.</p>
    </div>
    <div className="demo-board">
      <div className="demo-flow">
        <div className="demo-screen">
          <div><Laptop size={21}/><strong>Your laptop</strong><small>01</small></div>
          <code>{command}</code>
          <button ref={start} type="button" aria-disabled={phase !== "idle" && !done}
            onClick={() => { if (phase === "idle" || done) { setCount(0); setPhase("sending"); } }}>
            {done ? <><ArrowClockwise/>Replay demo</> : phase === "idle" ? <>Queue command <ArrowRight/></> :
              phase === "sending" ? "Sending…" : <><CheckCircle/>Queued</>}
          </button>
        </div>
        <Path wireless active={phase === "sending"}/>
        <button type="button" ref={send} className="demo-device" aria-disabled={!ready}
          onClick={() => { if (ready) setPhase("typing"); }}>
          <small aria-hidden="true">02</small>
          <img src={device} width="480" height="262" alt="AirGap Paste prototype"/>
          <span><HandTap size={19}/>{phase === "typing" ? "Typing…" : done ? "Sent" : ready ? "Tap SEND" : "AirGap Paste"}</span>
        </button>
        <Path active={phase === "typing"}/>
        <div className="demo-screen demo-target">
          <div><Terminal size={21}/><strong>Server console</strong><small>03</small></div>
          <code><b>$ </b>{command.slice(0, count)}<i/></code>
          <span>{done ? <><CheckCircle/>Typed · Enter not pressed</> : phase === "typing" ? count + " / " + command.length + " characters" : "Waiting for keyboard input"}</span>
        </div>
      </div>
      <div className="demo-guide" role="status"><strong>0{phase === "idle" || phase === "sending" ? 1 : ready ? 2 : 3} / 03</strong>{hints[phase]}</div>
    </div>
  </section>;
}
