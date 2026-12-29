import { useEffect, type RefObject } from 'react';
import type HlsInstance from 'hls.js';

interface LiveStreamPlayerProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  streamUrl: string | null;
  isActive: boolean;
  volume: number;
  isMuted: boolean;
  onPlayingChange: (playing: boolean) => void;
  onStreamError: () => void;
}

export function LiveStreamPlayer({
  videoRef,
  streamUrl,
  isActive,
  volume,
  isMuted,
  onPlayingChange,
  onStreamError,
}: LiveStreamPlayerProps) {
  // Attach HLS stream lazily only when Live TV is active and URL changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!isActive || !streamUrl) {
      if (video.getAttribute('src') || video.currentSrc) {
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      onPlayingChange(false);
      return;
    }

    let hls: HlsInstance | null = null;
    let recoveredOnce = false;
    let cancelled = false;

    const handleCanPlay = () => {
      if (cancelled) return;
      video
        .play()
        .then(() => {
          if (!cancelled) onPlayingChange(true);
        })
        .catch(() => {
          if (!cancelled) onPlayingChange(false);
        });
    };

    const handlePlaying = () => {
      if (!cancelled) onPlayingChange(true);
    };

    const handlePause = () => {
      if (!cancelled) onPlayingChange(false);
    };

    const handleNativeError = () => {
      if (!cancelled && !hls) {
        onStreamError();
      }
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('pause', handlePause);
    video.addEventListener('error', handleNativeError);

    void (async () => {
      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.load();
        return;
      }

      const { default: Hls } = await import('hls.js');
      if (cancelled) return;

      if (Hls.isSupported()) {
        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: false,
          maxBufferLength: 10,
          maxMaxBufferLength: 20,
          startFragPrefetch: true,
        });

        hls.on(Hls.Events.MANIFEST_PARSED, handleCanPlay);
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (!data.fatal || cancelled || !hls) return;
          if (!recoveredOnce && data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            recoveredOnce = true;
            hls.recoverMediaError();
            return;
          }
          if (!recoveredOnce && data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            recoveredOnce = true;
            hls.startLoad();
            return;
          }
          onStreamError();
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(video);
      } else {
        onStreamError();
      }
    })();

    return () => {
      cancelled = true;
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('error', handleNativeError);
      if (hls) {
        hls.destroy();
      }
      video.pause();
    };
  }, [isActive, onPlayingChange, onStreamError, streamUrl, videoRef]);

  // Keep native video volume & mute synced
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = Math.max(0, Math.min(1, volume / 100));
    video.muted = isMuted;
  }, [isMuted, videoRef, volume]);

  return (
    <video
      ref={videoRef}
      playsInline
      controls={false}
      preload="none"
      autoPlay
      className="h-full w-full bg-black object-contain"
    />
  );
}
