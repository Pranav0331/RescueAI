# RescueAI — 90–120 Second Demo Script

**Total Target Time:** ~105 seconds (1 minute 45 seconds)  
**Pre-flight Setup:** Run `npm run dev`, open `http://localhost:5173/` in Chrome, and have a non-sensitive test scene image ready on Desktop.

---

### [0:00 – 0:15] The Problem & Opening
- **Screen:** Landing Page (`/`), showing **Backend connected** and `gemini-2.5-flash`.
- **Narration:**  
  *"In real emergencies—highway crashes, sudden floods, or medical crises—vital details arrive as chaotic voice notes, photos, or mixed Hindi and English messages. People panic, rumors mix with facts, and unverified helpline numbers circulate online. Meet **RescueAI**—turning messy crisis information into life-saving action."*

### [0:15 – 0:30] Safety-First Design & Multimodal Input
- **Action:** Click **Analyze an Emergency** (`/analyze`). Point to the red `112 / 100 / 108 / 101` bar at the top.
- **Narration:**  
  *"Notice first: RescueAI never makes someone wait for AI in immediate danger—one-tap official India emergency numbers stay pinned right at the top. Below, witnesses can enter English, Hindi, or Hinglish text, drag-and-drop scene photos, record voice notes directly in the browser, and optionally attach a city or GPS location."*
- **Action:** Click the **Road Accident** synthetic preset (or paste a synthetic Hinglish/Hindi flood scenario), attach your test photo, and click **Analyze Emergency**.

### [0:30 – 0:55] Real Gemini Multimodal Analysis & Safety Guardrails
- **Screen:** Intelligent Action Center appears with structured `gemini-2.5-flash` results.
- **Narration:**  
  *"On the backend, `@google/genai` sends the multimodal inputs to `gemini-2.5-flash` inside untrusted-input boundaries and validates strict JSON output. Our deterministic safety guardrails ensure flares are never suggested near fuel leaks, sparse inputs trigger an explicit **Assessment Incomplete** warning instead of a false 'Low' urgency, and the dashboard clearly separates **User-Reported Facts**, **Evidence Observations**, and **AI Inferences**."*
- **Action:** Check off Step 1 on the **Prioritized Action Checklist** (`1 / X completed`).

### [0:55 – 1:15] Verified India Resources & Location Assistance
- **Action:** Scroll to **Verified India Emergency Resources** and click **Open Resources** (`/resources`) briefly.
- **Narration:**  
  *"Crucially, AI never invents phone numbers. RescueAI matches each incident against a curated directory verified from official Government of India portals—like ERSS `112` and NHAI Highway Helpline `1033`—complete with source URLs, coverage limits, and clearly separated Google Maps facility searches."*

### [1:15 – 1:35] Smart Incident Reporting & Bilingual Support
- **Action:** Open the **Smart Incident Report & Export** panel (or switch to `/reports`), toggle **Redact sensitive details**, and click **Download PDF** (and optionally show a Hindi report).
- **Narration:**  
  *"Finally, coordinators can redact personal phone numbers or GPS coordinates with one click and export a clean JSON payload or Hindi-capable PDF brief for responders—while keeping all media in RAM and reports session-only by default."*

### [1:35 – 1:45] Closing & Impact
- **Screen:** Return to Landing Page or Action Center summary.
- **Narration:**  
  *"RescueAI bridges chaotic crisis inputs and trustworthy, bilingual emergency action—built cleanly on React, Express, Gemini 2.5 Flash, and ready for Google Cloud Run. Thank you."*
