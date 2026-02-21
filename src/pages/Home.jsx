import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Button from '../components/Button';

export default function Home() {
  const navigate = useNavigate();
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      setIsSupported(false);
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-black flex flex-col items-center justify-center overflow-hidden font-sans selection:bg-fuchsia-500/30">
      
      {/* Background Animated Gradient Mesh - PURE NEON */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 -left-4 w-96 h-96 bg-rose-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-96 h-96 bg-fuchsia-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-96 h-96 bg-violet-600 rounded-full mix-blend-screen filter blur-[128px] opacity-30 animate-blob animation-delay-4000"></div>
        
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-15 mix-blend-overlay"></div>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:32px_32px]"></div>
      </div>

      <div className="relative z-10 max-w-4xl px-6 flex flex-col items-center text-center">
        
        {/* Pill Badge - Cyberpunk Pink */}
        <div className="fade-in-up mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/10 backdrop-blur-md shadow-[0_0_20px_rgba(217,70,239,0.2)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-fuchsia-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-fuchsia-500"></span>
          </span>
          <span className="text-sm font-medium tracking-wide text-fuchsia-300">WebRTC Native API Integration</span>
        </div>

        <h1 className="fade-in-up delay-100 text-6xl md:text-8xl font-extrabold tracking-tight mb-6 text-white drop-shadow-2xl">
          Next-Gen <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-fuchsia-400 to-violet-400 animate-gradient-x">
            Screen Sharing.
          </span>
        </h1>

        <p className="fade-in-up delay-200 text-lg md:text-xl text-zinc-400 max-w-2xl mb-12 leading-relaxed font-light">
          A high-performance demonstration of robust media stream lifecycles, advanced state management, and real-time browser capabilities.
        </p>

        <div className="fade-in-up delay-300 w-full flex flex-col items-center">
          {!isSupported ? (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-6 py-4 rounded-2xl font-medium backdrop-blur-md flex items-center gap-3">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              Your browser does not support the WebRTC Display Media API.
            </div>
          ) : (
            <Button onClick={() => navigate('/screen-test')}>
              Initialize Workspace
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}