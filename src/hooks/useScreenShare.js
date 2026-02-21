import { useState, useRef, useEffect, useCallback } from 'react';

export function useScreenShare() {
  const [status, setStatus] = useState('idle');
  const [errorType, setErrorType] = useState(null);
  const [metadata, setMetadata] = useState(null);
  
  const [stream, setStream] = useState(null); 
  const [webcamStream, setWebcamStream] = useState(null); 
  
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true); 
  const [isWebcamOn, setIsWebcamOn] = useState(false); 
  
  const screenStreamRef = useRef(null);
  const micStreamRef = useRef(null); 
  const webcamStreamRef = useRef(null); 

  const isRequestingRef = useRef(false);
  const isMountedRef = useRef(true);

  // ---------------------------------------------------------
  // THE FIX: Aggressive Hardware Teardown Utility
  // Ensures tracks are soft-muted, hard-stopped, and dereferenced.
  // ---------------------------------------------------------
  const killStreamTracks = (streamRef) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => {
        track.enabled = false; // Soft mute (0 bytes transmitted instantly)
        track.stop();          // Hard kill (Releases hardware lock)
      });
      streamRef.current = null;
    }
  };

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopSharing();
    };
  }, []);

  const stopSharing = useCallback(() => {
    killStreamTracks(screenStreamRef);
    killStreamTracks(micStreamRef);
    killStreamTracks(webcamStreamRef);
    
    // Failsafe: Wipe the combined master stream
    if (stream) {
      stream.getTracks().forEach(track => {
        track.enabled = false;
        track.stop();
      });
    }

    setStream(null);
    setWebcamStream(null);
    setIsWebcamOn(false);
    setStatus('stopped');
    setMetadata(null);
  }, [stream]);

  const resetToIdle = () => setStatus('idle');

  const startSharing = async ({ startWithMic = true, startWithWebcam = false } = {}) => {
    if (isRequestingRef.current) return;
    isRequestingRef.current = true;

    setErrorType(null);
    setStatus('requesting');
    
    setIsMicOn(startWithMic);
    setIsWebcamOn(startWithWebcam);
    setIsVideoOn(true); 

    let localMicStream = null;
    let localScreenStream = null;
    let localWebcamStream = null;

    try {
      if (startWithMic) {
        try {
          localMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (micErr) {
          console.warn("Microphone access denied or unavailable.");
          setIsMicOn(false);
        }
      }

      if (startWithWebcam) {
        try {
          localWebcamStream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
            audio: false // THE FIX: Explicitly deny audio so Asus AI Noise-canceling doesn't piggyback on the camera!
          });
        } catch (camErr) {
          console.warn("Webcam access denied.");
          setIsWebcamOn(false);
        }
      }

      if (!isMountedRef.current) {
        if (localMicStream) localMicStream.getTracks().forEach(t => t.stop());
        if (localWebcamStream) localWebcamStream.getTracks().forEach(t => t.stop());
        isRequestingRef.current = false;
        return;
      }

      localScreenStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: 30 } },
        audio: true,
        selfBrowserSurface: 'exclude',
        surfaceSwitching: 'include' 
      });

      if (!isMountedRef.current) {
        if (localMicStream) localMicStream.getTracks().forEach(t => t.stop());
        if (localWebcamStream) localWebcamStream.getTracks().forEach(t => t.stop());
        if (localScreenStream) localScreenStream.getTracks().forEach(t => t.stop());
        isRequestingRef.current = false;
        return;
      }

      micStreamRef.current = localMicStream;
      screenStreamRef.current = localScreenStream;
      if (localWebcamStream) {
        webcamStreamRef.current = localWebcamStream;
        setWebcamStream(localWebcamStream);
      }

      const combinedStream = new MediaStream();
      combinedStream.addTrack(localScreenStream.getVideoTracks()[0]);

      const systemAudioTracks = localScreenStream.getAudioTracks();
      if (systemAudioTracks.length > 0) combinedStream.addTrack(systemAudioTracks[0]);

      if (localMicStream) combinedStream.addTrack(localMicStream.getAudioTracks()[0]);

      setStream(combinedStream);

      const settings = localScreenStream.getVideoTracks()[0].getSettings();
      setMetadata({
        width: settings.width,
        height: settings.height,
        displaySurface: settings.displaySurface || 'unknown'
      });

      setStatus('granted');

      localScreenStream.getVideoTracks()[0].onended = () => {
        stopSharing();
      };

    } catch (err) {
      if (localMicStream) localMicStream.getTracks().forEach(t => t.stop());
      if (localWebcamStream) localWebcamStream.getTracks().forEach(t => t.stop());
      if (localScreenStream) localScreenStream.getTracks().forEach(t => t.stop());

      setStatus('error');
      if (err.name === 'NotAllowedError') setErrorType('denied'); 
      else if (err.name === 'AbortError' || err.message.includes('cancelled')) setErrorType('cancelled');
      else setErrorType('unknown');
    } finally {
      isRequestingRef.current = false;
    }
  };

  const toggleMic = async () => {
    if (!stream) return;
    
    if (isMicOn) {
      // THE FIX: Physically destroy the mic track and rip it out of the active stream
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach(track => { 
          track.enabled = false;
          track.stop(); 
          stream.removeTrack(track); 
        });
        micStreamRef.current = null;
      }
      setIsMicOn(false);
    } else {
      try {
        const newMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = newMicStream;
        newMicStream.getAudioTracks().forEach(track => stream.addTrack(track));
        setIsMicOn(true);
      } catch (err) {
        console.error("Failed to re-enable microphone", err);
        setIsMicOn(false); 
      }
    }
  };

  const toggleVideo = () => {
    if (stream) {
      const nextState = !isVideoOn;
      stream.getVideoTracks().forEach(track => track.enabled = nextState);
      setIsVideoOn(nextState);
    }
  };

  const toggleWebcam = async () => {
    if (isWebcamOn) {
      killStreamTracks(webcamStreamRef);
      setWebcamStream(null);
      setIsWebcamOn(false);
    } else {
      try {
        const newWebcamStream = await navigator.mediaDevices.getUserMedia({ 
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false // THE FIX: Explicitly deny audio here too!
        });
        webcamStreamRef.current = newWebcamStream;
        setWebcamStream(newWebcamStream);
        setIsWebcamOn(true);
      } catch (err) {
        console.error("Failed to access webcam", err);
        setIsWebcamOn(false);
      }
    }
  };

  return { 
    status, errorType, metadata, stream, webcamStream,
    isMicOn, isVideoOn, isWebcamOn,
    startSharing, stopSharing, toggleMic, toggleVideo, toggleWebcam, resetToIdle
  };
}