import { useState } from 'react';
import { Compass, Shield } from 'lucide-react';

interface GameArtworkProps {
  src?: string;
  alt: string;
  variant?: 'skyhaven' | 'shadow' | 'default';
  accentColor?: string;
  className?: string;
}

export function GameArtwork({
  src,
  alt,
  variant = 'default',
  accentColor = '#0F766E',
  className = 'w-full h-full object-cover',
}: GameArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  if (variant === 'skyhaven') {
    return (
      <div className={`relative overflow-hidden bg-gradient-to-br from-sky-700 via-sky-600 to-teal-700 ${className}`}>
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0369A1" />
              <stop offset="60%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#E0F2FE" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#skyGrad)" />
          <circle cx="510" cy="84" r="44" fill="#FEF3C7" fillOpacity="0.9" />
          <path d="M0 280 Q140 240 260 270 T520 260 T640 285 L640 360 L0 360 Z" fill="#F0F9FF" fillOpacity="0.7" />
          {/* Floating islands */}
          <path d="M120 190 L260 190 L232 238 L185 268 L146 232 Z" fill="#475569" />
          <path d="M116 190 Q190 170 264 190 L260 198 L120 198 Z" fill="#16A34A" />
          <rect x="172" y="150" width="32" height="38" fill="#E2E8F0" />
          <polygon points="166,150 188,128 210,150" fill="#B45309" />
          <path d="M350 164 L520 164 L488 228 L434 268 L382 222 Z" fill="#334155" />
          <path d="M344 164 Q434 140 526 164 L520 172 L350 172 Z" fill="#15803D" />
          <rect x="424" y="112" width="16" height="50" fill="#F1F5F9" />
          <path d="M432 118 L472 90 M432 118 L398 92 M432 118 L442 74" stroke="#FEF9C3" strokeWidth="4" strokeLinecap="round" />
          {/* Bridge */}
          <path d="M258 190 Q305 215 352 164" stroke="#78350F" strokeWidth="5" fill="none" strokeDasharray="8 4" />
        </svg>
        <div className="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent">
          <Compass className="w-5 h-5 text-white/80" aria-hidden="true" />
        </div>
      </div>
    );
  }

  if (variant === 'shadow') {
    return (
      <div className={`relative overflow-hidden bg-slate-900 ${className}`}>
        <svg viewBox="0 0 640 360" className="w-full h-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="shBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#shBg)" />
          <g stroke="#334155" strokeWidth="1" opacity="0.6">
            <line x1="0" y1="60" x2="640" y2="60" />
            <line x1="0" y1="120" x2="640" y2="120" />
            <line x1="0" y1="180" x2="640" y2="180" />
            <line x1="0" y1="240" x2="640" y2="240" />
            <line x1="0" y1="300" x2="640" y2="300" />
            <line x1="120" y1="0" x2="120" y2="360" />
            <line x1="240" y1="0" x2="240" y2="360" />
            <line x1="360" y1="0" x2="360" y2="360" />
            <line x1="480" y1="0" x2="480" y2="360" />
          </g>
          {/* Architectural stealth corridors */}
          <rect x="70" y="90" width="160" height="270" fill="#0B1120" stroke="#475569" strokeWidth="1.5" />
          <rect x="400" y="60" width="170" height="300" fill="#0B1120" stroke="#475569" strokeWidth="1.5" />
          <polygon points="230,175 400,120 400,250" fill="#14B8A6" fillOpacity="0.16" />
          <circle cx="230" cy="175" r="7" fill="#14B8A6" />
          <circle cx="230" cy="175" r="22" stroke="#14B8A6" strokeWidth="1.5" fill="none" strokeDasharray="4 4" />
          <path d="M120 310 L290 240 L480 280" stroke="#94A3B8" strokeWidth="2" fill="none" strokeDasharray="6 6" />
        </svg>
        <div className="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-slate-950/65 via-transparent to-transparent">
          <Shield className="w-5 h-5 text-teal-300/80" aria-hidden="true" />
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(135deg, ${accentColor}, #0F172A)`,
      }}
    >
      <div className="text-center px-4 text-white/90">
        <Compass className="w-8 h-8 mx-auto mb-2 opacity-75" aria-hidden="true" />
        <p className="text-sm font-medium tracking-tight line-clamp-2">{alt}</p>
      </div>
    </div>
  );
}
