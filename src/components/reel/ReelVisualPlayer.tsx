import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { ReelItem } from '../../types';

interface ReelVisualPlayerProps {
  reel: Pick<
    ReelItem,
    'title' | 'visualSrc' | 'visualGradient' | 'accentTone' | 'durationSec' | 'objectUrl' | 'niche'
  >;
  autoPlay?: boolean;
  watermarked?: boolean;
  watermarkText?: string;
  onDoubleTapLike?: () => void;
  className?: string;
  controlsBottomOffset?: string;
  compact?: boolean;
}

export const ReelVisualPlayer: React.FC<ReelVisualPlayerProps> = ({
  reel,
  autoPlay = true,
  watermarked = false,
  watermarkText = 'PROMOTIONREEL PREVIEW',
  onDoubleTapLike,
  className = '',
  controlsBottomOffset = 'bottom-3',
  compact = false,
}) => {
  const [playing, setPlaying] = useState(autoPlay);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lastTapRef = useRef<number>(0);

  useEffect(() => {
    setPlaying(autoPlay);
  }, [autoPlay, reel.title]);

  useEffect(() => {
    if (videoRef.current) {
      if (playing) videoRef.current.play().catch(() => {});
      else videoRef.current.pause();
    }
  }, [playing]);

  useEffect(() => {
    if (!playing || reel.objectUrl) return;
    const stepMs = 120;
    const durationMs = Math.max(8, reel.durationSec || 24) * 1000;
    const increment = (stepMs / durationMs) * 100;
    const timer = window.setInterval(() => {
      setProgress((prev) => (prev + increment >= 100 ? 0 : prev + increment));
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [playing, reel.durationSec, reel.objectUrl]);

  const handleStageClick = () => {
    const now = Date.now();
    if (onDoubleTapLike && now - lastTapRef.current < 280) {
      onDoubleTapLike();
      setHeartBurst(true);
      setTimeout(() => setHeartBurst(false), 750);
    } else {
      setPlaying((prev) => !prev);
    }
    lastTapRef.current = now;
  };

  const currentSeconds = Math.floor((progress / 100) * (reel.durationSec || 24));
  const formatSec = (s: number) => `0:${String(s).padStart(2, '0')}`;

  return (
    <div
      className={`relative overflow-hidden bg-[#09090B] select-none ${
        playing ? '' : 'reel-paused'
      } ${className}`}
      onClick={handleStageClick}
      style={{ background: reel.visualGradient }}
    >
      {/* Uploaded local preview video (when user picks an MP4/MOV file) */}
      {reel.objectUrl ? (
        <video
          ref={videoRef}
          src={reel.objectUrl}
          className="absolute inset-0 w-full h-full object-cover"
          loop
          muted={muted}
          playsInline
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress((v.currentTime / v.duration) * 100);
          }}
        />
      ) : reel.visualSrc && !imageError ? (
        <img
          src={reel.visualSrc}
          alt={reel.title}
          referrerPolicy="no-referrer"
          onError={() => setImageError(true)}
          className="absolute inset-0 w-full h-full object-cover animate-ken-burns"
        />
      ) : (
        /* Styled atmospheric fallback for reels without a dedicated bitmap */
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <div
            className="absolute -top-12 -right-12 w-56 h-56 rounded-full blur-3xl animate-ambient-shift"
            style={{ backgroundColor: reel.accentTone || '#6366F1' }}
          />
          <div
            className="absolute -bottom-16 -left-16 w-60 h-60 rounded-full blur-3xl animate-ambient-shift opacity-40"
            style={{ backgroundColor: '#F43F5E' }}
          />
          <div className="relative z-10 max-w-[220px]">
            <p className="text-xs font-medium text-white/75 mb-2 tracking-wide">
              {reel.niche}
            </p>
            <p className="text-xl font-bold text-white leading-snug tracking-tight">
              {reel.title}
            </p>
          </div>
        </div>
      )}

      {/* Measured contrast scrim for crisp caption legibility */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-black/35" />

      {/* Optional watermark preview overlay */}
      {watermarked && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
          <div className="-rotate-24 text-white/25 font-mono text-xs sm:text-sm font-semibold tracking-[0.22em] whitespace-nowrap border-y border-white/20 py-2 px-8">
            {watermarkText}
          </div>
        </div>
      )}

      {/* Top micro playback controls */}
      {!compact && (
        <div
          className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="font-mono text-[11px] font-medium text-white/90 bg-black/45 backdrop-blur-md px-2.5 py-1 rounded-md tabular-nums">
            {formatSec(currentSeconds)} / {formatSec(reel.durationSec || 24)}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPlaying((p) => !p)}
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              aria-label={playing ? 'Pause preview' : 'Play preview'}
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
            </button>
            <button
              onClick={() => setMuted((m) => !m)}
              className="w-8 h-8 rounded-full bg-black/45 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/65 transition-colors"
              aria-label={muted ? 'Unmute preview' : 'Mute preview'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Center paused indicator */}
      <AnimatePresence>
        {!playing && !compact && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-20"
          >
            <div className="w-16 h-16 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-white">
              <Play className="w-7 h-7 ml-1 fill-white" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Double-tap heart burst */}
      <AnimatePresence>
        {heartBurst && (
          <motion.div
            initial={{ opacity: 0, scale: 0.4, rotate: -10 }}
            animate={{ opacity: 1, scale: 1.25, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.6, y: -24 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center z-30"
          >
            <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-2xl" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Smooth progress bar */}
      <div
        className={`pointer-events-none absolute left-3 right-3 ${controlsBottomOffset} z-20 h-[3px] bg-white/25 rounded-full overflow-hidden`}
      >
        <div
          className="h-full bg-white rounded-full transition-[width] duration-150 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
};
