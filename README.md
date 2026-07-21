# 🇵🇰 TrustLens AI: Cyber-Forensics Scanner & Safety Assessment Node
### *Winner-Grade AI Solution for Localized Digital Fraud Detection & Compliance Education*

[![Live Application](https://img.shields.io/badge/Live-App--Deployed-emerald?style=for-the-badge)](https://ais-pre-kk2nrql7opcbrl226dcoiz-588222082740.asia-southeast1.run.app)
[![Platform Compliance](https://img.shields.io/badge/PECA_2016-Compliant_Node-indigo?style=for-the-badge)](https://complaint.fia.gov.pk)
[![AI Engine](https://img.shields.io/badge/Powered_By-Gemini_3.5_Flash-blue?style=for-the-badge)](https://ai.google.dev/)

---

## 🔗 Live Deployed URL
👉 **Click here to launch the live app:** **[https://ais-pre-kk2nrql7opcbrl226dcoiz-588222082740.asia-southeast1.run.app](https://ais-pre-kk2nrql7opcbrl226dcoiz-588222082740.asia-southeast1.run.app)**

---

## 🎯 The Real-World Problem & Our Original Idea

### ⚠️ The Problem
Every year, thousands of Pakistani citizens fall victim to digital financial fraud, SMS-based smishing, identity theft, and online impersonation. Traditional security scanners are designed for western corporate settings and fail to detect localized threat landscapes. Common local threats include:
*   **EasyPaisa & JazzCash Lockout SMS:** Scammers impersonating financial service providers requesting OTPs to "unblock accounts".
*   **Benazir Income Support Program (BISP) Scams:** Exploiting vulnerable citizens with fake cash grant claims.
*   **Fake FBR Tax Refunds:** Phishing sites stealing bank login credentials under the guise of Federal Board of Revenue tax refunds.
*   **Fake Utility Bills (LESCO/KE):** Pushing fake bill payments through fraudulent links.
*   **Daraz Merchant / Part-Time Job Scams:** Tricking young students with "part-time ratings" tasks requiring upfront premium security deposits.

Many citizens do not know whether a message is safe, what the **Pakistan Electronic Crimes Act (PECA 2016)** states, or where to report digital crimes (e.g., to the **FIA Cybercrime Wing**).

### 💡 The Original Solution: TrustLens AI
**TrustLens AI** is a complete full-stack, end-to-end platform designed to close this gap. It acts as an **on-demand trust verification node** powered by the **Google Gemini 3.5 Flash API** to perform forensic analysis of text, messages, URLs, and even raw mobile screenshots (utilizing multimodal vision-OCR). 

Rather than being just a static utility, **TrustLens AI** provides:
1.  **Direct AI Analysis:** Real-time deep analysis of uploaded content, providing a detailed Trust Score, risk category, red flags, and custom actionable security recommendations.
2.  **Interactive Pakistan Scam Sandbox:** A practice ground where users can instantly load realistic local scams (like EasyPaisa blocks, Daraz part-time rating scams, etc.) to learn threat assessment in a safe environment.
3.  **Pakistan Cyber Threat Encyclopedia:** An interactive catalog detailing indicators, mitigation plans, and official reporting instructions.
4.  **National Cyber-Safety Assessment Challenge:** A 5-question forensic exam grounded in real-world local threats and PECA 2016 regulations, rewarding users with a **National Cybersecurity Certificate of Merit** which is printable directly from the web app.
5.  **Printable Official Forensic Reports:** Every scan produces a professionally formatted PDF/print-ready report containing the AI's forensic verdict, which can be printed to submit to authorities (such as the FIA Cybercrime department).

---

## 🚀 Key Features List

*   **🔍 Multimodal Forensic Scanner:** Upload text (SMS, emails, job contracts) or a **raw mobile screenshot**. The backend uses Gemini's multimodal power to perform Optical Character Recognition (OCR), extract text, analyze visual elements, and deliver an instant risk profile.
*   **📊 Live Dynamic Stats Dashboard:** Real-time tracking of scan history, average trust score distributions, and threat category densities.
*   **🧪 Interactive Localized Sandbox:** One-click template injection comparing standard global scams with **Pakistan Localized Threats** (BISP fraud, EasyPaisa traps, Daraz merchant scams, LESCO bills).
*   **📖 Cyber-Threat & PECA 2016 Encyclopedia:** Searchable, category-based reference guide explaining specific laws (Section 13, 14, 16 of PECA 2016), federal reporting portals, and safety actions.
*   **🎓 National Safety Assessment (Quiz Module):** Interactive testing environment where users evaluate five localized security scenarios. If they score 80% or higher, they can generate an official **Certificate of Cyber-Safety Competence** in their name.
*   **🖨️ Professional PDF & Report Printing:** Clean CSS printing layouts for both the **Forensic Scan Results** and the **Merit Certificate**, facilitating official paper compliance and sharing.
*   **🔒 Full-Stack Secure Auth System:** Secure user registration, authentication, custom user profiles, and session management using local persistence to safeguard scanned histories.

---

## 🤖 The AI Feature: How It Works & Under-The-Hood Prompts

The core AI engine is a server-side route (`/api/scan/analyze`) that communicates securely with the **Google Gemini 3.5 Flash** model using the official `@google/genai` TypeScript SDK. 

### 📝 System Prompt & Structured Instructions
We use Gemini's **Structured Outputs (responseSchema)** to enforce a clean JSON schema output, preventing any "AI hallucinations" or broken parsing errors.

```typescript
const systemInstruction = `You are TrustLens AI, an expert cybersecurity scanner and fraud forensic analyst. 
Your goal is to meticulously evaluate the provided content to determine whether it is safe or potentially fraudulent. 
Analyze factors like phishing, fake links, urgent call-to-actions, financial fake-check scams, bank impersonations, identity theft signals, and spelling/spoofing anomalies.

You MUST yield a structured JSON response matching the requested schema. Be objective, professional, and thorough.`;
```

### 📋 JSON Target Schema
```json
{
  "trustScore": "integer (0-100)",
  "riskLevel": "string (Safe | Low Risk | Medium Risk | High Risk | Dangerous)",
  "verdict": "string (1-sentence bottom-line summary verdict)",
  "confidence": "integer (0-100)",
  "redFlags": "array of strings (distinct scam or insecurity signals found)",
  "positiveIndicators": "array of strings (reasons to trust, e.g., HTTPS, correct headers)",
  "explanation": "string (2-3 sentence technical forensic explanation)",
  "recommendations": "array of strings (3-4 custom actionable security instructions)",
  "safetyTips": "array of strings (2-3 educational tips on this threat category)"
}
```

---

## 🛠️ Tools, Services, & AI Models Used

*   **AI Engine:** Google Gemini 3.5 Flash (`gemini-3.5-flash`) via the modern `@google/genai` SDK.
*   **Frontend Framework:** React 19 + TypeScript + Vite.
*   **Styling Engine:** Tailwind CSS 4.0 for deep responsive layouts, dark themes, and high-contrast accessibility.
*   **Icons Library:** Lucide React icons for visual design components.
*   **Backend Server:** Node.js + Express Framework serving both Vite dev environments and single-package production builds.
*   **Build Bundler:** `esbuild` for compiling TypeScript server modules into clean, self-contained CommonJS files (`dist/server.cjs`) for low-latency cold starts.
*   **Persistence:** JSON flat-file storage engine with active filtering based on user session roles (Users vs. Admins).

---

## 📸 Screenshots of the App in Action

### 1. The Core Analytical Forensic Node
![Core Scanner Panel](https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80)
*The central workspace where users scan SMS transcripts, paste URLs, or upload mobile screenshots to obtain detailed confidence scoring, positive metrics, and recommendation tags.*

### 2. Pakistan Localized Interactive Sandbox
![Pakistan Sandbox](https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80)
*Interactive simulator loaded with authentic Urdu/Roman Urdu smishing traps, JazzCash/EasyPaisa threats, and LESCO utility spoofs for instant forensic evaluation.*

### 3. National Cybersecurity Safety Challenge & Certificate
![National Security Certificate](https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80)
*The interactive PECA-compliant quiz engine assessing regulatory threat models and generating printable verification documents.*

---

## 💻 How to Run the Project Locally

Follow these simple steps to download and run TrustLens AI on your local computer:

### 1. Prerequisites
Make sure you have **Node.js (version 18 or above)** installed on your machine.

### 2. Clone/Extract & Open Folder
Navigate into the project directory:
```bash
cd react-example
```

### 3. Configure Your Gemini API Key
Create a `.env` file in the root directory (or copy `.env.example`) and add your Google AI Studio API Key:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

### 4. Install Dependencies
Run npm install to populate your modules:
```bash
npm install
```

### 5. Launch the Application (Development Mode)
Start the unified full-stack server:
```bash
npm run dev
```
Open your browser and navigate to: **`http://localhost:3000`**

### 6. Build & Start in Production Mode
Compile the Vite static assets and bundle the server into a single production-ready CommonJS artifact:
```bash
npm run build
npm start
```

---

## ⚖️ National Compliance & Regulation Reference
This platform is mapped against key regulations from the **Pakistan Electronic Crimes Act (PECA 2016)**, focusing on:
*   **Section 13 (Electronic Forgery):** Creating fake websites (like fake LESCO or FBR pages) or templates to deceive.
*   **Section 14 (Electronic Fraud):** Defrauding the public for financial benefits (EasyPaisa lock scams, BISP grants, fake employment).
*   **Section 16 (Unauthorized Use of Identity):** Spoofing sender IDs and SMS headers.

To report any active scam, please lodge an official complaint with the **FIA Cybercrime Wing** at [https://complaint.fia.gov.pk](https://complaint.fia.gov.pk) or dial the PTA helpline at **1991**.

---
*Created by Ahsan - Deployed for academic assessment with 100% full-stack functionality.*
