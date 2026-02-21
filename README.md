# 🎙️ Studio Session: Advanced WebRTC Broadcasting

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

A high-performance, responsive frontend application demonstrating robust handling of modern browser Media Web APIs. This project goes beyond basic screen sharing by implementing a Google Meet-style broadcasting environment with hardware lobbies, Picture-in-Picture (PiP) facecam, and aggressive stream teardown protocols.

**[View Live Deployment Here](#)** *(Replace with your live link)*

---

## ✨ Key Features

* **The "Green Room" Lobby:** A pre-join configuration screen allowing users to toggle their microphone and webcam hardware *before* triggering browser screen-share permissions.
* **Picture-in-Picture Facecam:** Combines `getDisplayMedia` (screen) and `getUserMedia` (front-facing camera) into a seamless, responsive layout that shifts from side-by-side (desktop) to a stacked view (mobile).
* **Infinite Mirror Prevention:** Utilizes `selfBrowserSurface: 'exclude'` to hide the active application tab from the Chrome picker, preventing the disorienting "Droste effect" (hall of mirrors).
* **Aggressive Hardware Teardown:** Completely destroys hardware tracks (`track.stop()`) upon muting, ensuring the browser's recording indicator light fully turns off and preventing rogue background audio leaks.
* **Cinematic UI:** Built entirely with Tailwind CSS v4.1, featuring a pure black canvas, animated neon gradient meshes, and visionOS-style frosted glassmorphism (`backdrop-blur`).

---

## 🚀 Quick Start Setup

To run this project locally:

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/your-repo-name.git](https://github.com/your-username/your-repo-name.git)
   cd your-repo-name
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

---

## 🧠 Architecture & Edge Cases Handled

Building a reliable WebRTC wrapper in React requires navigating several complex lifecycles and hardware API quirks. Here is how this application handles them:

### 1. React 18 Strict Mode vs. Hardware Locks (Zombie Tracks)

In React Strict Mode, components mount, unmount, and remount instantly. Without safeguards, this causes the `getDisplayMedia` API to fire twice, creating an orphaned "zombie" hardware stream in the background that cannot be stopped.

* **The Fix:** The `useScreenShare` hook utilizes strict `useRef` locks (`isRequestingRef` and `isMountedRef`) to block duplicate initialization and instantly kill any streams if the component unmounts while the browser permission dialog is open.

### 2. Soft Muting vs. Hard Stopping

Standard WebRTC applications often use `track.enabled = false` to mute a user. While this sends silence (0 bytes) to the stream, it leaves the physical microphone running, which keeps the browser's recording light active.

* **The Fix:** This application implements a "Hard Stop" when the microphone is toggled off. It iterates through the active `MediaStream`, physically calls `.stop()` on the audio track to release the hardware, and dynamically requests a fresh track when the user unmutes.

### 3. Screen Record Fallbacks

The Screen Capture API (`getDisplayMedia`) is not supported on mobile native browsers (iOS Safari, Android Chrome).

* **The Fix:** The root page validates `navigator.mediaDevices.getDisplayMedia` before rendering the application. If unsupported, it gracefully degrades and displays a contextual warning UI rather than crashing the React tree.

---

## 🛑 Known Browser Quirks

* **Chrome's Grace Period:** When the microphone is hard-stopped, Google Chrome intentionally delays turning off the address bar recording icon for 1-3 seconds. This is a hardcoded Chromium security feature designed to prevent malicious sites from rapidly flickering the microphone without the user noticing.
* **macOS System Audio:** Apple restricts full-system audio sharing on macOS. If a user on a Mac checks "Share audio" in the Chrome picker, it will generally only capture audio from specific browser tabs, not the entire desktop environment.

---

## 🛠️ Built With

* **React 18** (Hooks, Custom Hooks, Functional Components)
* **Vite** (Build tool)
* **Tailwind CSS 4.1** (Styling, Animations)
* **Browser Web APIs** (`MediaDevices`, `MediaStream`, `WebRTC`)
