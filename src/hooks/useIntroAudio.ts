import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

interface AudioContextProps {
  isMuted: boolean;
  toggleMute: () => void;
}

export const AudioContext = createContext<AudioContextProps | null>(null);

export function AudioProvider({ children }: { children: React.ReactNode }) {
  const [isMuted, setIsMuted] = useState(false);
  const location = useLocation();
  
  // Use React useRef so the Audio instance is not recreated during re-renders
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasPlayedRef = useRef(false);
  const isMutedRef = useRef(false);

  // Eagerly initialize audioRef.current on the first render to avoid duplicate objects
  if (typeof window !== "undefined" && !audioRef.current) {
    audioRef.current = new Audio("/audio/ambient.mp3");
    audioRef.current.volume = 1.0; // Play at original volume (1.0)
    audioRef.current.loop = false;
  }

  // Effect 1: Global audio lifecycle listener (runs once on mount)
  useEffect(() => {
    console.log("[INTRO AUDIO] component mounted");
    console.log("[INTRO AUDIO] audio source: /audio/ambient.mp3");

    const audio = audioRef.current;
    if (!audio) return;

    const stopAudio = () => {
      audio.pause();
      audio.currentTime = 0;
      console.log("[INTRO AUDIO] PLAYBACK STOPPED");
    };

    const handleMetadata = () => {
      console.log("[INTRO AUDIO] metadata loaded");
      console.log(`[INTRO AUDIO] network state: ${audio.networkState}`);
      console.log(`[INTRO AUDIO] ready state: ${audio.readyState}`);
    };

    const handleCanPlay = () => {
      console.log("[INTRO AUDIO] audio can play");
    };

    const handleError = () => {
      console.log("[INTRO AUDIO] audio error", audio.error);
    };

    audio.addEventListener("loadedmetadata", handleMetadata);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("error", handleError);
    audio.addEventListener("ended", stopAudio);

    return () => {
      audio.removeEventListener("loadedmetadata", handleMetadata);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("error", handleError);
      audio.removeEventListener("ended", stopAudio);
    };
  }, []);

  // Effect 2: Page path observer for autoplay and user interaction (runs when pathname changes)
  useEffect(() => {
    // Play ONLY on the landing page ("/")
    if (location.pathname !== "/") {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      return;
    }
    if (hasPlayedRef.current) return;

    const audio = audioRef.current;
    if (!audio) return;

    let stopTimeout: number | undefined;
    let fadeInterval: number | undefined;

    const stopAudio = () => {
      audio.pause();
      audio.currentTime = 0;
      console.log("[INTRO AUDIO] PLAYBACK STOPPED");
    };

    const startPlayback = () => {
      if (hasPlayedRef.current) return;
      hasPlayedRef.current = true;

      console.log("[INTRO AUDIO] attempting autoplay");
      audio.currentTime = 0;
      audio.muted = isMutedRef.current;
      audio.volume = 1.0;

      audio.play()
        .then(() => {
          console.log("[INTRO AUDIO] PLAYBACK STARTED");
          removeInteractionListeners(); // Clean up listeners on successful play
          
          // Play for exactly 10s: 8.5s of full volume followed by 1.5s fade out
          stopTimeout = window.setTimeout(() => {
            const initialVolume = audio.volume;
            const step = initialVolume / 15; // 15 steps over 1.5 seconds (100ms interval)
            fadeInterval = window.setInterval(() => {
              if (audio.volume > step) {
                audio.volume = Math.max(0, audio.volume - step);
              } else {
                window.clearInterval(fadeInterval);
                stopAudio();
                audio.volume = initialVolume; // Reset target volume for future instances
              }
            }, 100);
          }, 8500);
        })
        .catch((err) => {
          console.log("[INTRO AUDIO] autoplay blocked by browser:", err.message);
          hasPlayedRef.current = false; // Reset so interaction can play it
          registerInteractionListeners();
        });
    };

    const handleInteraction = () => {
      console.log("[INTRO AUDIO] user interaction detected");
      removeInteractionListeners();
      startPlayback();
    };

    const registerInteractionListeners = () => {
      window.addEventListener("click", handleInteraction, { once: true });
      window.addEventListener("pointerdown", handleInteraction, { once: true });
      window.addEventListener("keydown", handleInteraction, { once: true });
      window.addEventListener("touchstart", handleInteraction, { once: true });
    };

    const removeInteractionListeners = () => {
      window.removeEventListener("click", handleInteraction);
      window.removeEventListener("pointerdown", handleInteraction);
      window.removeEventListener("keydown", handleInteraction);
      window.removeEventListener("touchstart", handleInteraction);
    };

    // Trigger autoplay attempt
    startPlayback();

    return () => {
      removeInteractionListeners();
      if (stopTimeout) window.clearTimeout(stopTimeout);
      if (fadeInterval) window.clearInterval(fadeInterval);
    };
  }, [location.pathname]);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    isMutedRef.current = nextMuted;
    if (audioRef.current) {
      audioRef.current.muted = nextMuted;
    }
  };

  return React.createElement(
    AudioContext.Provider,
    { value: { isMuted, toggleMute } },
    children
  );
}

export function useIntroAudio() {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error("useIntroAudio must be used within an AudioProvider");
  }
  return context;
}

export default useIntroAudio;
