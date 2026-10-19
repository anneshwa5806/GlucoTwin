# 💻 GlucoTwin - Frontend Client

This is the Next.js 16 frontend for the **GlucoTwin Continuous Glucose Digital Twin & Multi-Agent Clinical AI Platform**.

For full project architecture, machine learning backend setup, and system details, please refer to the main repository [README.md](../README.md).

---

## 🛠️ Frontend Tech Stack

- **Framework**: [Next.js 16.4](https://nextjs.org/) (App Router, Turbopack)
- **UI Engine**: [React 19.3](https://react.dev/) & [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Data Visualization**: [Recharts 3.10](https://recharts.org/) (Continuous Glucose Monitoring curves, risk indicators)
- **State & Caching**: [TanStack React Query v5](https://tanstack.com/query)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Validation**: [Zod](https://zod.dev/)

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Ensure `.env.local` exists in this directory (`frontend/`):
```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api
GROQ_API_KEY=your_groq_api_key_here
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key_here
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
sarvam_api_key=your_sarvam_api_key_here
```

### 3. Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available NPM Scripts

- `npm run dev`: Runs Next.js development server with Turbopack on port 3000.
- `npm run build`: Compiles and builds production bundle.
- `npm run start`: Starts production server after building.
- `npm run lint`: Runs ESLint for TypeScript / Next.js syntax validation.

---

## 🧭 Main Application Pages

- `/`: Product Landing Page with interactive System Architecture Modal
- `/dashboard`: Clinician Digital Twin Console (CGM charts, SHAP risk drivers, "What-If" simulator)
- `/patient/home`: Patient Portal with daily glucose status & diet/activity logging
- `/language`: Multilingual Voice Intake with Sarvam AI Indic Speech-to-Text
- `/demo`: Guided Interactive Demo Experience

---

## 👥 Team BioMatrix
- **Sumit Sill**: Team Leader & Full Stack Developer
- **Anneshwa Das**: AI / ML Developer
- **Institution**: Heritage Institute of Technology, Kolkata

