# Amber

### Warm, adaptive protection before fatigue hits.

**Amber** is a browser-based screen-wellbeing companion designed for students and developers. It helps you notice long screen sessions, understand your current strain level, and take short, gentle resets before fatigue builds up.

* **Live App:** <https://hamna-1.github.io/Amber-/>
* **GitHub Repository:** <https://github.com/Hamna-1/Amber->
* **Team:** Amber
* **Hackathon:** CPS'26 — MedTech, Health & Wellbeing
* **Login / Guest Access:** No account or login required. Opens immediately in any modern browser.

![Scan to open Amber](docs/amber-qr.png)

> Scan the QR code above or open the live link directly on desktop or mobile.

---

## Features: Sense → Score → Act → Learn

### Sense

* Tracks **active screen time** while Amber's home view is open.
* Includes **Pocket Note**, a typing-rhythm scratchpad to help you reflect on your pace.
* Includes an optional **Camera Check** for posture/tension and room brightness checks (opt-in only, user-initiated, and processed locally).

### Score

* Converts tracked active time plus a late-hour factor into a heuristic **0–100 strain score**.
* Shows three adaptive states: **Rested** ($< 40$), **Strain building** ($40\text{–}69$), and **High strain** ($70+$).
* Includes a **Demo speed ($60\times$)** toggle inside **Settings** for quick demonstrations.

### Act

* Shifts the interface across four themes (**Honey & Dusk**, **Lavender Twilight**, **Blush Garden**, and **Ocean Sunrise**) and activates **Calm Mode** at high strain.
* Provides a **Sensory Shield** with an adjustable warm tint overlay, glare guard, and a pause-animations toggle.
* Recommends short guided resets using a local rule-based suggestion engine.
* Includes a **15-exercise Reset Library** with custom animated SVG visuals for breathing, eyes, head massage, neck/shoulders/back, and hands/wrists.
* Sends gentle break prompts at **20, 35, and 50 minutes** and at high strain using an in-app toast, a soft bell chime, and optional browser desktop notifications.

### Learn

* **Quick check-in** lets you log **I have a headache** or **I feel drained** (mutually exclusive, keeping the latest selection active and scrolling smoothly to the updated reset suggestion).
* **Trigger Insights** displays check-in summaries and a 24-hour pattern chart.
* Includes **Load demo data**, **Clear logs**, and **JSON export**.

---

## Setup Instructions (Run Locally)

### Requirements

* Node.js (v20 or v22 LTS recommended)
* npm and Git

### Steps

```bash
git clone https://github.com/Hamna-1/Amber-.git
cd Amber-
npm install
npm run dev
```

Open the local URL shown in your terminal: `http://localhost:5173/Amber-/`

### Production Build

```bash
npm run build
```

The compiled static site is generated inside the `dist/` folder.

---

## Privacy, Permissions & Disclaimers

See the full details in [PRIVACY_AND_DISCLAIMERS.md](docs/PRIVACY_AND_DISCLAIMERS.md).

* **Local-only storage:** No backend, no accounts, and no database. Everything stays in your browser's `localStorage`.
* **Notifications (optional):** Only requested if you enable **Desktop pop-ups** in Settings. Used solely for break reminders.
* **Camera (optional):** Only requested after you explicitly start a check in **Camera Check**. No video or images are uploaded or stored remotely.
* **Not a medical device:** Amber is a general wellbeing companion. It does **not** diagnose, prevent, or treat migraines, eye disease, anxiety, burnout, or any medical condition.
* **Browser limitation:** Amber tints and softens its own webpage only. For system-wide warmth on Windows, pair it with **Windows Night light** (`Win + A`).

---

## Disclosure: AI Tools, Boilerplate & Major Libraries

* **Core Stack & Major Libraries:** React, Vite, JavaScript, CSS, and custom inline SVG animations.
* **Browser APIs Used:** `localStorage`, Web Audio API (synthesized soft bell chime), and Notification API (optional desktop reminders).
* **Fonts:** Manrope and Pinyon Script via Google Fonts.
* **External API Keys:** None required.
* **Boilerplate Declared:** Standard Vite + React JavaScript starter template and a standard GitHub Actions workflow for GitHub Pages deployment.
* **AI Coding Assistants Disclosed:** Gemini, Claude, and ChatGPT were used for planning, UI/SVG refinement, troubleshooting, code assistance, and documentation drafting. All code was reviewed, integrated, and tested by the team.

---

## Additional Documentation

* [Privacy, Permissions & Disclaimers](docs/PRIVACY_AND_DISCLAIMERS.md)