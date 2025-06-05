'use client';

import { useEffect, useRef } from 'react';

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

    const createPlayer = () => {
        if (!containerRef.current) return;

        playerRef.current = new window.YT.Player(containerRef.current, {
            videoId,
            height: '100%',
            width: '100%',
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
                    const duration = event.target.getDuration();
                    if (resumeFrom > 0 && resumeFrom < duration) {
                        event.target.cueVideoById({
                            videoId,
                            startSeconds: resumeFrom,
                        });
                    }
                },
                onStateChange: (event: YT.OnStateChangeEvent) => {
                    if (event.data === window.YT.PlayerState.PLAYING) {
                        intervalRef.current = setInterval(() => {
                            const currentTime = playerRef.current?.getCurrentTime();
                            if (saveProgress && currentTime) saveProgress(currentTime, false);
                        }, 4000);
                    } else if (
                        event.data === window.YT.PlayerState.PAUSED ||
                        event.data === window.YT.PlayerState.ENDED
                    ) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        const currentTime = playerRef.current?.getCurrentTime?.();
                        if (currentTime !== undefined && saveProgress) {
                            const isEnded = event.data === window.YT.PlayerState.ENDED;
                            saveProgress(currentTime, isEnded);
                        }
                    }
                },
            },
        });
    };

    const destroyPlayer = () => {
        if (playerRef.current && typeof playerRef.current.destroy === 'function') {
            try {
                if (containerRef.current && containerRef.current.parentNode) {
                    playerRef.current.destroy();
                }
            } catch (err) {
                console.warn("Player destroy error:", err);
            }
            playerRef.current = null;
        }
    };

    useEffect(() => {
        if (!videoId) return;

        if (containerRef.current) {
            containerRef.current.innerHTML = "";
        }

        const loadAPI = () => {
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            document.body.appendChild(tag);
        };

        const setupPlayer = () => {
            destroyPlayer();
            createPlayer();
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
    }, [videoId, resumeFrom]);

    return <div key={videoId} ref={containerRef} className="aspect-video w-full h-full" />;
}
