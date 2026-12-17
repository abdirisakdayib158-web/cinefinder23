import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader2, AlertTriangle, RotateCcw,
} from 'lucide-react';

const formatTime = (s: number) => {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
};

/**
 * In-app HTML5 video player for authorized direct-play sources.
 * Custom controls (play/pause, volume, seek, fullscreen), a loading state
 * while the video buffers, and a friendly retry state when playback fails.
 */
export function VideoPlayer({ src, title }: { src: string; title: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffering, setBuffering] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);

  const retry = useCallback(() => {
    setFailed(false);
    setBuffering(true);
    setAttempt((a) => a + 1);
  }, []);

  // Keep fullscreen state in sync when the user escapes via the OS control.
  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) void v.play().catch(() => setFailed(true));
    else v.pause();
  };

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
  };

  const toggleFullscreen = () => {
    const shell = shellRef.current;
    if (!shell) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void shell.requestFullscreen?.().catch(() => {});
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v || !duration) return;
    const next = Number(e.target.value);
    v.currentTime = next;
    setTime(next);
  };

  const onVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Number(e.target.value);
    v.volume = next;
    setVolume(next);
    v.muted = next === 0;
    setMuted(next === 0);
  };

  return (
    <div ref={shellRef} className="group relative aspect-video w-full overflow-hidden bg-black">
      {failed ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black px-6 text-center">
          <AlertTriangle className="h-10 w-10 text-amber-400" />
          <div>
            <p className="font-display text-base font-semibold text-white">
              Playback unavailable
            </p>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-neutral-400">
              We couldn't load the video for “{title}”. The source may be offline or
              blocked by your network.
            </p>
          </div>
          <button
            onClick={retry}
            className="flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-accent/25 transition-all hover:bg-accent-soft"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
        </div>
      ) : (
        <>
          <video
            key={attempt}
            ref={videoRef}
            src={src}
            playsInline
            preload="metadata"
            className="h-full w-full"
            onClick={togglePlay}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration);
              setBuffering(false);
            }}
            onWaiting={() => setBuffering(true)}
            onPlaying={() => setBuffering(false)}
            onCanPlay={() => setBuffering(false)}
            onError={() => {
              setBuffering(false);
              setFailed(true);
            }}
            onEnded={() => setPlaying(false)}
          />

          {buffering && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <Loader2 className="h-12 w-12 animate-spin text-white/80" />
            </div>
          )}

          {/* Controls overlay */}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3 pb-2.5 pt-8 opacity-100 transition-opacity duration-200 sm:px-4 sm:pb-3">
            {/* Seek bar */}
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={time}
              onChange={onSeek}
              aria-label="Seek"
              className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-[var(--accent,#e50914)] outline-none"
              style={{ accentColor: 'var(--accent, #e50914)' }}
            />
            <div className="mt-1.5 flex items-center justify-between text-[11px] tabular-nums text-neutral-300">
              <span>{formatTime(time)}</span>
              <span>{duration ? formatTime(duration) : '—'}</span>
            </div>

            <div className="mt-1 flex items-center gap-3">
              <button
                onClick={togglePlay}
                aria-label={playing ? 'Pause' : 'Play'}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/25 transition-transform hover:scale-105"
              >
                {playing ? (
                  <Pause className="h-4 w-4 fill-white" />
                ) : (
                  <Play className="ml-0.5 h-4 w-4 fill-white" />
                )}
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
                >
                  {muted || volume === 0 ? (
                    <VolumeX className="h-4 w-4" />
                  ) : (
                    <Volume2 className="h-4 w-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={muted ? 0 : volume}
                  onChange={onVolume}
                  aria-label="Volume"
                  className="h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/25 sm:w-24"
                />
              </div>

              <span className="ml-auto hidden truncate text-xs text-neutral-400 sm:block">
                {title}
              </span>

              <button
                onClick={toggleFullscreen}
                aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15"
              >
                {fullscreen ? (
                  <Minimize className="h-4 w-4" />
                ) : (
                  <Maximize className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
