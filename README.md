# Study App 📖✨

A premium, high-contrast dark-themed Markdown editor and GenAI-powered study ecosystem. Wrapped inside a standalone **Electron Desktop Shell**, the Study App provides a highly focused workspace to organize, read, edit, and interactively study local Markdown notes with an integrated **Google Gemini AI Companion**.

---

## 🌟 Key Features

### 📁 Desktop Integration & Local Workspace
- **Native Directory Browser:** Connect directly to your local notes folder. Clicking the configuration gear icon opens your **native OS System Folder Dialog** to browse and select directories.
- **Collapsible File Tree:** A dedicated, strictly fixed left sidebar (`280px` wide) that recursively scans and renders your notes directory in a clean folder tree structure with file/folder icons.
- **Secure Sandbox Bridge:** Implements Electron's secure IPC communication (`contextIsolation` and `preload` script bridges) to perform local directory traversal and file I/O safely.

### 📝 Dual-Mode Workspace with Multi-Tab Routing
- **Multi-Tab Work Area:** Open multiple Markdown files concurrently in a robust tab-bar workspace. Unsaved changes are visually flagged with an amber dot indicator.
- **Uneditable View Mode:** Opens files by default in raw view mode to prevent accidental editing, featuring quick toggles.
- **Editable Raw Workspace:** One-click toggles edit mode ("Edit" changes to "Keep") allowing you to write standard Markdown with automatic disk saving.
- **Immersive 100% Full-Width Markdown Viewer:** Built-in Markdown parser compiles files instantly to structured HTML. Switching to **View** mode automatically collapses sidebars to stretch the reading canvas to 100% full-width.

### 🧠 Gemini GenAI Study Companion
Toggle the glowing **AI Companion Panel** on any open note to launch a suite of grounded AI study utilities:
- **Grounded Note Summaries:** Generate structured summaries, bulleted take-aways, and key highlights grounded strictly in the note's active contents.
- **3D Flipping Flashcards:** Automatically extract core definitions and concepts into dynamic, interactive study cards that flip on click with smooth 3D CSS rotate perspectives.
- **Contextual Q&A Chat:** A direct conversational chat bubble workspace. Ask questions, request examples, or probe deep concepts while the AI references your active note context.

---

## 🎨 Premium HSL Styling & Aesthetics

The application maintains a gorgeous, custom-crafted dark UI utilizing HSL variables and **Pure Vanilla CSS** without external framework dependency clutter:
- **High-Contrast Dark Theme:** Features pitch-black primary canvases (`#020306`), deep navy-slate secondary layers (`#0b1021`), and rich tertiary highlights (`#141c35`) for distinct structural contrast.
- **Cyberpunk Glowing Elements:** Sleek neon border highlights (`--border-active: #6366f1`) and indigo/teal backdrops with glassmorphism backdrop-filters.
- **Fluid Micro-Animations:** Elegant slide-ins, 3D card perspectives, and active tab highlights.
- **Perfect Scaling:** Text is set to an optimized scale for long study sessions (`19px` monospace in raw editor, `20px` in Markdown preview) with spacious vertical line-heights.

---

## 🛠️ Technology Stack

- **Frontend Core:** [Next.js 16](https://nextjs.org/) (App Router, React 19, TypeScript)
- **Desktop Shell:** [Electron 35](https://www.electronjs.org/) (Secure Preload IPC bridge)
- **Styling:** Pure Vanilla CSS Design System (`src/app/globals.css`)
- **GenAI Core:** Google Gemini API via official [@google/genai SDK](https://www.npmjs.com/package/@google/genai)
- **Markdown Compiler:** [marked](https://marked.js.org/)
- **Icons:** [lucide-react](https://lucide.github.io/lucide/)

---

## 📂 Project Architecture

```
study_app/
├── main.js                 # Electron Main Process Window Controller
├── preload.js              # Secure IPC Bridge for System File Dialogs
├── package.json            # Desktop execution scripts & dependency definitions
├── public/                 # Static assets & App icons
│   ├── icon.png            # Premium glowing book desktop application icon
│   └── favicon.ico         # Web browser fallback icon
└── src/
    ├── app/                # Next.js App Router Structure
    │   ├── api/            # Local Host Server endpoints
    │   │   ├── ai/         # Gemini GenAI summarization, flashcards, & chat controllers
    │   │   ├── browse/     # Local in-browser folder traversal fallback API
    │   │   └── files/      # Directory scanner, file I/O read/write endpoints
    │   ├── globals.css     # Dark contrast, glassmorphism design tokens & styles
    │   ├── layout.tsx      # Main wrapper & metadata anchors
    │   └── page.tsx        # Workspace, tab router, state controller
    └── components/         # Reusable glassmorphic UI components
        ├── AIPanel.tsx     # Summaries, 3D Flashcards & Chat Sidebar
        ├── EditorArea.tsx  # Dual Raw/View editor with marked compilation
        ├── FileTree.tsx    # Recursive collapsible folder structure
        ├── FolderBrowser.tsx# Web directory selection fallback picker
        └── SettingsModal.tsx# API Key config and Native Folder dialogue trigger
```

---

## 🚀 Getting Started

### 📋 Prerequisites
- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)

### 📥 Installation

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/your-username/study_app.git
   cd study_app
   ```

2. **Install Dependencies:**
   ```bash
   npm install
   ```

3. **Get a Google Gemini API Key:**
   - Visit [Google AI Studio](https://aistudio.google.com/) and grab a free API Key.
   - You can enter the API Key directly in the app's **Settings Modal** (it is saved securely to your local storage).
   - *Optionally*, you can set it as a local system environment variable:
     ```bash
     # Windows PowerShell
     $env:GEMINI_API_KEY="your_api_key_here"
     
     # macOS/Linux
     export GEMINI_API_KEY="your_api_key_here"
     ```

---

## 💻 Available Scripts

### 🖥️ Running as a Desktop App (Recommended)
This starts the local Next.js server and boots up the secure Electron frame simultaneously in a single terminal command:
```powershell
npm run electron:dev
```
- Electron will open once the Next.js server is fully listening on `http://localhost:3000`.
- Clicking the configuration gear icon will summon your native OS folder explorer dialog box.

### 🌐 Running in the Web Browser
If you prefer running inside a standard web browser (Chrome, Edge, Firefox):
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view it.
- *Note:* In web mode, the browser restricts native folder dialog access. The application will gracefully fallback to our custom glassmorphic directory picker modal starting at your user home folder.

### 🏗️ Compiling for Production
Build the Next.js production build and check type integrity:
```bash
npm run build
```

---

## 🔒 Security Practices
- **Context Isolation:** Enabled in `main.js`. The renderer process (Next.js) has zero access to Node.js internals or native desktop commands.
- **Preload Sandboxing:** Only a single, sanitized bridge function `window.electronAPI.selectFolder()` is exposed via `preload.js` to trigger the folder dialog.
- **Client Key Storage:** Your Gemini API Key is stored on your device only—either in your secure local session or your local system environment variables. It is never logged or transmitted to any third-party host other than the official Google Gemini API gateway.

---

Enjoy your study sessions! 🚀📖
