"use client";

import { useEffect, useRef, useCallback } from "react";

declare global {
  interface Window {
    YT: typeof YT;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerProps {
  videoId: string;
  resumeFrom?: number;
  saveProgress?: (currentTime: number, isEnded: boolean) => void;
}

export default function YouTubePlayerSection({
  videoId,
  resumeFrom = 0,
  saveProgress,
}: YouTubePlayerProps) {
  const playerRef = useRef<YT.Player | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPlayerReady = useRef(false);

  const createPlayer = useCallback(() => {
    if (!containerRef.current) return;

    playerRef.current = new window.YT.Player(containerRef.current, {
      videoId,
      height: "100%",
      width: "100%",
      playerVars: {
        autoplay: 0,
        modestbranding: 1,
        rel: 0,
        iv_load_policy: 3,
        disablekb: 1,
        controls: 1,
      },
      events: {
        onReady: (event: YT.PlayerEvent) => {
          isPlayerReady.current = true;

          const player = event.target;
          playerRef.current = player;

          const duration = player.getDuration();
          if (resumeFrom > 0 && resumeFrom < duration) {
            player.cueVideoById({
              videoId,
              startSeconds: resumeFrom,
            });
          }

          player.addEventListener("onStateChange", (stateEvent: YT.OnStateChangeEvent) => {
            const player = playerRef.current;
            if (!player || typeof player.getCurrentTime !== "function") return;

            if (stateEvent.data === window.YT.PlayerState.PLAYING) {
              intervalRef.current = setInterval(() => {
                save(player, stateEvent, duration);
              }, 4000);
            } else if (
              stateEvent.data === window.YT.PlayerState.PAUSED ||
              stateEvent.data === window.YT.PlayerState.ENDED
            ) {
              if (intervalRef.current) clearInterval(intervalRef.current);
              save(player, stateEvent, duration);
            }
          });
        }
      }
    });
  }, [videoId, resumeFrom]);

  const save = (player: YT.Player, stateEvent: YT.OnStateChangeEvent, duration: number) => {
    const currentTime = player.getCurrentTime();

    if (currentTime !== undefined && saveProgress) {
      const isEnded =
        stateEvent.data === window.YT.PlayerState.ENDED ||
        (duration > 0 && currentTime / duration >= 0.9);
      saveProgress(currentTime, isEnded);
    }
  }

  const destroyPlayer = () => {
    if (playerRef.current && typeof playerRef.current.destroy === "function") {
      try {
        if (containerRef.current && containerRef.current.parentNode) {
          playerRef.current.destroy();
        }
      } catch (err) {
        console.warn("Player destroy error:", err);
      }
      playerRef.current = null;
      isPlayerReady.current = false;
    }
  };

  useEffect(() => {
    if (!videoId) return;

    if (containerRef.current) {
      containerRef.current.innerHTML = "";
    }

    const loadAPI = () => {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.body.appendChild(tag);
    };

    const setupPlayer = () => {
      destroyPlayer();

      setTimeout(() => {
        createPlayer();
      }, 0);
    };


    if (!window.YT || !window.YT.Player) {
      window.onYouTubeIframeAPIReady = setupPlayer;
      loadAPI();
    } else {
      setupPlayer();
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      destroyPlayer();
    };
  }, [videoId, resumeFrom, createPlayer]);

  return (
    <div
      key={videoId}
      ref={containerRef}
      className="aspect-video w-full h-full"
    />
  );
}
