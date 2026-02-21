import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useScreenShare } from '../hooks/useScreenShare';
import Button from '../components/Button';

const IconButton = ({ onClick, isActive, activeColor, inactiveColor, children, danger }) => {
  const baseStyle = "w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ease-out transform hover:-translate-y-2 hover:scale-110 active:scale-90 cursor-pointer shadow-2xl relative overflow-hidden group";
  
  const bgStyle = danger 
    ? "bg-gradient-to-br from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white shadow-red-500/50 border border-red-400/50" 
    : isActive 
      ? `bg-black/50 hover:bg-black/80 ${activeColor} border border-white/10 backdrop-blur-xl shadow-black/50` 
      : `bg-zinc-900/90 hover:bg-zinc-800 ${inactiveColor} border border-zinc-700/50 shadow-black/50`;

  return (
    <button onClick={onClick} className={`${baseStyle} ${bgStyle}`}>
      <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors duration-300"></div>
      <span className="relative z-10">{children}</span>
    </button>
  );
};

export default function ScreenTest() {
  const navigate = useNavigate();
  const playerContainerRef = useRef(null);
  
  const videoRef = useRef(null);
  const webcamRef = useRef(null); 
  
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [showLobby, setShowLobby] = useState(false); // NEW: Controls the Pre-Join Screen
  const [lobbyPrefs, setLobbyPrefs] = useState({ mic: true, webcam: false }); // NEW: User's chosen settings
  
  const { 
    status, errorType, metadata, stream, webcamStream, 
    isMicOn, isVideoOn, isWebcamOn,
    startSharing, stopSharing, toggleMic, toggleVideo, toggleWebcam, resetToIdle
  } = useScreenShare();

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream, status]);

  useEffect(() => {
    if (webcamRef.current && webcamStream) webcamRef.current.srcObject = webcamStream;
  }, [webcamStream, isWebcamOn]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullScreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullScreen = () => {
    if (!document.fullscreenElement) playerContainerRef.current?.requestFullscreen().catch(err => console.error(err));
    else document.exitFullscreen();
  };

  // Handles joining from the Lobby with the selected toggles
  const handleJoinStudio = () => {
    startSharing({ startWithMic: lobbyPrefs.mic, startWithWebcam: lobbyPrefs.webcam });
  };

  const renderContent = () => {
    // 1. Idle & Pre-Join Lobby Logic
    if (status === 'idle') {
      if (!showLobby) return <IdleState onStart={() => setShowLobby(true)} onBack={() => navigate('/')} />;
      return <LobbyState prefs={lobbyPrefs} setPrefs={setLobbyPrefs} onJoin={handleJoinStudio} onBack={() => setShowLobby(false)} />;
    }

    if (status === 'requesting') return <LoadingState />;
    if (status === 'error') return <ErrorState type={errorType} onRetry={() => { resetToIdle(); setShowLobby(true); }} onBack={() => navigate('/')} />;
    if (status === 'stopped') return <StoppedState onRetry={() => { resetToIdle(); setShowLobby(true); }} onBack={() => navigate('/')} />;

    return (
      <div 
        ref={playerContainerRef} 
        className={`relative flex flex-col items-center justify-center w-full group transition-all duration-500 ${isFullScreen ? 'h-screen' : 'min-h-[650px] h-full'}`}
      >
        <div className={`relative w-full h-full rounded-[2rem] overflow-hidden p-[2px] shadow-[0_0_80px_-20px_rgba(217,70,239,0.3)] transition-all duration-500 ${isFullScreen ? 'rounded-none p-0' : ''}`}>
          
          {!isFullScreen && (
            <div className="absolute inset-[-100%] animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,#c026d3_0%,#06b6d4_50%,#c026d3_100%)] opacity-40 group-hover:opacity-100 transition-opacity duration-700"></div>
          )}
          
          {/* FIXED LAYOUT: Removed order utilities. Screen naturally flows first, webcam flows second. */}
          <div className={`relative w-full h-full bg-[#030303] flex overflow-hidden z-10 transition-all duration-500 ${isFullScreen ? '' : 'rounded-[30px]'} ${isWebcamOn ? 'p-3 md:p-4 flex-col lg:flex-row gap-3 md:gap-4' : 'flex-col'}`}>
            
            {/* 1. SCREEN SHARE SECTION (Top on Mobile, Left on Desktop) */}
            <div className={`relative flex flex-col justify-center items-center bg-black overflow-hidden transition-all duration-500 ${isWebcamOn ? 'flex-1 rounded-2xl border border-white/5 shadow-inner' : 'w-full h-full'}`}>
              
              <div className="absolute top-6 left-6 right-6 flex justify-between items-start z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <div className="px-4 py-2 bg-black/40 border border-cyan-500/50 rounded-full flex items-center gap-3 backdrop-blur-xl shadow-[0_0_20px_rgba(6,182,212,0.4)] pointer-events-auto">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500 shadow-[0_0_10px_#06b6d4]"></span>
                  </span>
                  <span className="text-cyan-400 text-sm font-black tracking-widest uppercase hidden sm:block">Live Session</span>
                </div>

                {metadata && (
                  <div className="bg-black/40 backdrop-blur-xl text-zinc-300 px-5 py-2 rounded-full text-sm font-medium border border-white/10 shadow-2xl pointer-events-auto hidden md:flex gap-3 items-center">
                    <div className="flex items-center gap-1.5">
                      <span className="text-fuchsia-400 font-bold uppercase text-xs tracking-wider">RES</span>
                      <span className="text-white">{metadata.width}x{metadata.height}</span>
                    </div>
                    <div className="w-1 h-1 rounded-full bg-zinc-600"></div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-fuchsia-400 font-bold uppercase text-xs tracking-wider">SRC</span>
                      <span className="capitalize text-white">{metadata.displaySurface}</span>
                    </div>
                  </div>
                )}
              </div>

              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted 
                className="w-full h-full object-contain relative z-0 scale-[1.01] group-hover:scale-100 transition-transform duration-700 ease-out"
              />
            </div>

            {/* 2. WEBCAM SECTION (Bottom on Mobile, Right on Desktop) */}
            {isWebcamOn && (
              <div className="relative w-full h-48 sm:h-64 lg:h-full lg:w-80 xl:w-[26rem] shrink-0 bg-black rounded-2xl overflow-hidden border border-zinc-700/50 shadow-[0_20px_50px_rgba(0,0,0,0.5),0_0_30px_rgba(217,70,239,0.15)] fade-in-up">
                <video
                  ref={webcamRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform scale-x-[-1]" 
                />
                <div className="absolute top-4 left-4 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg border border-white/10 flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981]"></div>
                   <span className="text-[10px] md:text-xs text-zinc-200 font-bold tracking-wider uppercase">Camera</span>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Floating Futuristic HUD Control Bar */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/60 backdrop-blur-3xl px-6 sm:px-8 py-4 rounded-[2.5rem] border border-white/10 shadow-[0_30px_60px_-10px_rgba(0,0,0,0.8),0_0_30px_-5px_rgba(192,38,211,0.3)] opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-8 group-hover:translate-y-0 z-30">
          
          <IconButton onClick={toggleMic} isActive={isMicOn} activeColor="text-white" inactiveColor="text-zinc-500">
            {isMicOn ? (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"></path></svg>
            ) : (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18M12 14a3 3 0 01-3-3V5a3 3 0 015.83-1M19 11a7 7 0 01-1.38 4.22m-4.52 4.69A7 7 0 015 11M12 21v-4m-4 4h8"></path></svg>
            )}
          </IconButton>

          <IconButton onClick={toggleVideo} isActive={isVideoOn} activeColor="text-white" inactiveColor="text-zinc-500">
            {isVideoOn ? (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
            ) : (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3l18 18"></path></svg>
            )}
          </IconButton>

          <IconButton onClick={toggleWebcam} isActive={isWebcamOn} activeColor="text-white" inactiveColor="text-zinc-500">
            {isWebcamOn ? (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"></path></svg>
            ) : (
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM3 3l18 18"></path></svg>
            )}
          </IconButton>

          <div className="w-1 h-8 rounded-full bg-white/10 mx-1 sm:mx-2"></div>

          <IconButton onClick={toggleFullScreen} isActive={true} activeColor="text-cyan-400 hover:text-cyan-300">
             {isFullScreen ? (
               <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20H5a2 2 0 01-2-2v-4m18 0v4a2 2 0 01-2 2h-4m-4-12V4h4m4 0v4m0-4h-4m0 0v4m-4-4h4"></path></svg>
             ) : (
               <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"></path></svg>
             )}
          </IconButton>

          <IconButton onClick={stopSharing} danger={true}>
            <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          </IconButton>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#000000] p-4 md:p-8 flex flex-col items-center font-sans selection:bg-fuchsia-500/30 overflow-hidden">
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-fuchsia-900/20 rounded-full blur-[150px] pointer-events-none z-0"></div>
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:64px_64px] pointer-events-none z-0"></div>

      <div className="max-w-7xl w-full flex-1 flex flex-col relative z-10 fade-in-up">
        
        <header className="mb-6 flex justify-between items-center px-4">
           <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-gradient-to-br from-fuchsia-500 to-violet-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(217,70,239,0.4)] relative overflow-hidden group">
                <div className="absolute inset-0 bg-white/20 group-hover:translate-x-full transition-transform duration-500 -skew-x-12 -translate-x-full"></div>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
             </div>
             <div>
               <h1 className="text-2xl font-extrabold text-white tracking-tight leading-none drop-shadow-lg">Studio Session</h1>
               <p className="text-fuchsia-400 font-medium text-sm mt-1 uppercase tracking-widest">Diagnostic Environment</p>
             </div>
           </div>
           {status !== 'granted' && status !== 'requesting' && (
             <Button variant="secondary" onClick={() => navigate('/')} className="px-6 py-3 text-sm rounded-full">
               Exit Studio
             </Button>
           )}
        </header>
        
        <main className="flex-1 flex flex-col justify-center items-center w-full p-2 relative">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// PRE-SESSION STATES
// -------------------------------------------------------------

const IdleState = ({ onStart, onBack }) => (
  <div className="flex flex-col items-center justify-center h-full fade-in-up w-full max-w-2xl text-center bg-black/40 backdrop-blur-2xl p-8 sm:p-16 rounded-[3rem] border border-white/5 shadow-2xl">
    <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-zinc-800 to-black rounded-full flex items-center justify-center mb-8 border border-zinc-700 shadow-[0_0_50px_rgba(0,0,0,0.5)] relative">
      <div className="absolute inset-0 rounded-full border border-fuchsia-500/20 animate-ping animation-delay-2000"></div>
      <svg className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-400 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
    </div>
    <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">Ready to Broadcast</h2>
    <p className="text-zinc-400 mb-10 text-base sm:text-lg leading-relaxed">Click below to open the setup lobby and configure your hardware devices.</p>
    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
      <Button onClick={onStart} variant="primary" className="text-lg px-10 py-4 w-full sm:w-auto">Configure Session</Button>
      <Button onClick={onBack} variant="secondary" className="text-lg px-10 py-4 rounded-2xl w-full sm:w-auto">Return Home</Button>
    </div>
  </div>
);

// NEW: The Pre-Join Green Room / Lobby Configuration
const LobbyState = ({ prefs, setPrefs, onJoin, onBack }) => (
  <div className="flex flex-col items-center justify-center h-full fade-in-up w-full max-w-xl text-center bg-black/40 backdrop-blur-2xl p-8 sm:p-12 rounded-[3rem] border border-white/5 shadow-2xl">
    <h2 className="text-3xl font-extrabold text-white mb-2 tracking-tight">Setup Devices</h2>
    <p className="text-zinc-400 mb-8 text-md">Set your microphone and camera preferences before sharing your screen.</p>

    <div className="w-full flex flex-col gap-4 mb-10">
      
      {/* Microphone Configuration Switch */}
      <div className="flex items-center justify-between bg-zinc-900/50 border border-zinc-700/50 p-4 rounded-2xl transition-all">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${prefs.mic ? 'bg-fuchsia-500/20 text-fuchsia-400 border border-fuchsia-500/30 shadow-[0_0_15px_rgba(217,70,239,0.2)]' : 'bg-zinc-800 text-zinc-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={prefs.mic ? "M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" : "M3 3l18 18M12 14a3 3 0 01-3-3V5a3 3 0 015.83-1M19 11a7 7 0 01-1.38 4.22m-4.52 4.69A7 7 0 015 11M12 21v-4m-4 4h8"}></path></svg>
          </div>
          <div className="text-left">
            <p className="text-white font-bold">Microphone</p>
            <p className="text-zinc-500 text-sm">{prefs.mic ? 'Enabled' : 'Muted'}</p>
          </div>
        </div>
        <button onClick={() => setPrefs(p => ({...p, mic: !p.mic}))} className={`w-14 h-8 rounded-full transition-colors relative shadow-inner ${prefs.mic ? 'bg-fuchsia-500' : 'bg-zinc-700'}`}>
          <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all shadow-md ${prefs.mic ? 'left-7' : 'left-1'}`}></div>
        </button>
      </div>

      {/* Webcam Configuration Switch */}
      <div className="flex items-center justify-between bg-zinc-900/50 border border-zinc-700/50 p-4 rounded-2xl transition-all">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${prefs.webcam ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-[0_0_15px_rgba(6,182,212,0.2)]' : 'bg-zinc-800 text-zinc-500'}`}>
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={prefs.webcam ? "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" : "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2zM3 3l18 18"}></path></svg>
          </div>
          <div className="text-left">
            <p className="text-white font-bold">Facecam</p>
            <p className="text-zinc-500 text-sm">{prefs.webcam ? 'Enabled' : 'Disabled'}</p>
          </div>
        </div>
        <button onClick={() => setPrefs(p => ({...p, webcam: !p.webcam}))} className={`w-14 h-8 rounded-full transition-colors relative shadow-inner ${prefs.webcam ? 'bg-cyan-500' : 'bg-zinc-700'}`}>
          <div className={`w-6 h-6 bg-white rounded-full absolute top-1 transition-all shadow-md ${prefs.webcam ? 'left-7' : 'left-1'}`}></div>
        </button>
      </div>
    </div>

    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
      <Button onClick={onJoin} variant="primary" className="flex-1 w-full sm:w-auto text-lg py-4">Join & Share Screen</Button>
      <Button onClick={onBack} variant="secondary" className="px-6 rounded-2xl w-full sm:w-auto">Cancel</Button>
    </div>
  </div>
);

const LoadingState = () => (
  <div className="flex flex-col items-center justify-center h-full fade-in-up w-full max-w-2xl text-center">
    <div className="relative w-28 h-28 mb-10">
      <div className="absolute inset-0 rounded-full border-t-4 border-fuchsia-500 animate-[spin_1s_linear_infinite]"></div>
      <div className="absolute inset-3 rounded-full border-r-4 border-cyan-500 animate-[spin_1.5s_linear_infinite]"></div>
      <div className="absolute inset-6 rounded-full border-b-4 border-violet-500 animate-[spin_2s_linear_infinite]"></div>
    </div>
    <h2 className="text-3xl font-extrabold text-white mb-3 tracking-tight">Awaiting Permissions</h2>
    <p className="text-zinc-400 text-lg">Please interact with the browser security prompt.</p>
  </div>
);

const ErrorState = ({ type, onRetry, onBack }) => (
  <div className="flex flex-col items-center justify-center h-full fade-in-up w-full max-w-2xl text-center bg-black/40 backdrop-blur-2xl p-8 sm:p-16 rounded-[3rem] border border-red-500/10 shadow-2xl">
    <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-red-900/50 to-black rounded-full flex items-center justify-center mb-8 border border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)]">
      <svg className="w-10 h-10 sm:w-12 sm:h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
    </div>
    <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">Connection Failed</h2>
    <p className="text-zinc-400 mb-10 text-base sm:text-lg">Hardware access was denied or cancelled. Please verify permissions and try again.</p>
    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
      <Button onClick={onRetry} variant="primary" className="w-full sm:w-auto">Attempt Reconnect</Button>
      <Button onClick={onBack} variant="secondary" className="rounded-2xl w-full sm:w-auto">Return Home</Button>
    </div>
  </div>
);

const StoppedState = ({ onRetry, onBack }) => (
  <div className="flex flex-col items-center justify-center h-full fade-in-up w-full max-w-2xl text-center bg-black/40 backdrop-blur-2xl p-8 sm:p-16 rounded-[3rem] border border-white/5 shadow-2xl">
    <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gradient-to-br from-zinc-800 to-black rounded-full flex items-center justify-center mb-8 border border-zinc-700 shadow-xl">
      <svg className="w-10 h-10 sm:w-12 sm:h-12 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"></path></svg>
    </div>
    <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4 tracking-tight">Session Terminated</h2>
    <p className="text-zinc-400 mb-10 text-base sm:text-lg">The media stream has been securely destroyed and hardware locks released.</p>
    <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
      <Button onClick={onRetry} variant="primary" className="w-full sm:w-auto">Start New Session</Button>
      <Button onClick={onBack} variant="secondary" className="rounded-2xl w-full sm:w-auto">Return Home</Button>
    </div>
  </div>
);