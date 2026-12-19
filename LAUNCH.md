# AirGap Paste launch checklist

## Current prototype

Open the [editor](https://airgap-paste-editor.web.app/) on the sending computer. The old /app page removes legacy localStorage records and opens the new origin. Re-pair once after migration. Hold SEND for five seconds on powered hardware to revoke all old application pairings if retiring old keys. This also removes other authorised clients.

Use a trusted environment. Hold SEND for two seconds to approve a requested pairing. For a transfer, tap after READY within one minute. Tap again to stop typing. Check keyboard layout in a blank editor before using the device. Text mode can trigger Enter and Tab. Never use secrets or circumvent site policy.

## Before taking payment

- Film a real, uninterrupted 20-second demonstration. Show the USB connection, a reviewed status command on a supported phone, the ready light, a tap and the resulting text without Enter. Show both screens. Keep the simulation labelled separately.
- Pilot with 10–20 homelab owners, sysadmins and field technicians. Ask each participant to explain the direction after five seconds, connect unaided and run the layout sample. Record time, mistakes and browser/OS combinations without recording their text.
- Test Windows, Linux and macOS with physical USB 2/3 connections, non-US layouts, VM focus changes, early release, wrong-device selection, reset, abort, disconnection, 60-second expiry with heartbeat and full 16 KB input. Compare actual output with a known fixture. Confirm device-side cancellation independently of the browser.
- Obtain production quotes for controller, switch, cable, LEDs, enclosure, assembly, testing, packaging, defects and shipping. Model VAT, campaign fees, returns, support and compliance costs before advertising prices. Test indicative EUR 29/39 early offers and EUR 49 retail privately. Evaluate EUR 79 display and EUR 199 five-unit options only after quotes.
- Complete applicable radio, electrical and product compliance review and independent security review before a retail release.

## Engineering follow-up

- Initial BLE Just Works enrollment still depends on a trusted location. For production, provision unique device identities during manufacture and verify them out of band with a device-specific QR label and an independently reviewed enrollment protocol. Verify revocation and reset on real hardware. A shared printed PIN is insufficient.
- For a display prototype, show mode, line count, character count and a device-rendered preview before confirmation. Test truncation with long commands.
- Evaluate a signed offline distribution, additional keyboard maps and native mobile access after measuring pilot demand. Keep managed enterprise enrolment separate from the consumer prototype.
