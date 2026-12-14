import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Volume2, VolumeX } from 'lucide-react';
import { CharacterAnimationController } from '../character/CharacterAnimationController';
import { CharacterSpriteHtml } from '../character/CharacterSprite';
import { useCharacterState } from '../character/CharacterStateManager';
import { ambientAudio } from '../utils/ambientAudio';

interface WelcomeScreenProps {
  onEnterApartment: (startMusic: boolean) => void;
}

const FLOATING_HEARTS = [
  { left: '6%', top: '78%', dur: '7.6s', delay: '0s', size: 18, color: '#FF7AB8' },
  { left: '14%', top: '58%', dur: '8.8s', delay: '1.3s', size: 14, color: '#FFA8D2' },
  { left: '22%', top: '84%', dur: '7.1s', delay: '2.2s', size: 16, color: '#9FD3FF' },
  { left: '78%', top: '80%', dur: '7.9s', delay: '0.7s', size: 18, color: '#FF7AB8' },
  { left: '86%', top: '60%', dur: '9.1s', delay: '1.9s', size: 15, color: '#CDBBFF' },
  { left: '93%', top: '76%', dur: '6.9s', delay: '2.8s', size: 16, color: '#FFA8D2' },
  { left: '50%', top: '90%', dur: '9.4s', delay: '1.5s', size: 14, color: '#FF7AB8' },
];

const STAR_SPARKLES = [
  { left: '9%', top: '18%', delay: '0.1s', size: 14, color: '#FFFFFF' },
  { left: '18%', top: '34%', delay: '0.9s', size: 12, color: '#FFE59E' },
  { left: '27%', top: '12%', delay: '1.4s', size: 16, color: '#FFF8F5' },
  { left: '38%', top: '22%', delay: '0.5s', size: 11, color: '#FFAED2' },
  { left: '62%', top: '14%', delay: '1.2s', size: 12, color: '#FFF8F5' },
  { left: '73%', top: '20%', delay: '0.4s', size: 16, color: '#FFE59E' },
  { left: '84%', top: '32%', delay: '1.7s', size: 13, color: '#FFAED2' },
  { left: '91%', top: '19%', delay: '0.8s', size: 15, color: '#FFFFFF' },
  { left: '13%', top: '70%', delay: '1.9s', size: 11, color: '#A8D8FF' },
  { left: '88%', top: '68%', delay: '1.1s', size: 12, color: '#CDBBFF' },
];

const HOVER_SPARKLES = [
  { x: -138, y: -22, delay: 0, color: '#FFE59E', sym: '✦' },
  { x: -102, y: -34, delay: 0.08, color: '#FF9FCB', sym: '♡' },
  { x: 108, y: -34, delay: 0.04, color: '#A8D8FF', sym: '✦' },
  { x: 140, y: -18, delay: 0.12, color: '#FFE59E', sym: '✧' },
  { x: -124, y: 24, delay: 0.1, color: '#CDBBFF', sym: '✧' },
  { x: 124, y: 24, delay: 0.06, color: '#FF9FCB', sym: '♡' },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnterApartment }) => {
  const { appearance } = useCharacterState();
  const [musicEnabled, setMusicEnabled] = useState(true);
  const [isEntering, setIsEntering] = useState(false);
  const [burstHearts, setBurstHearts] = useState(false);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  // Live blinking & breathing animation for Sriya's real pixel-art character sprite
  const controllerRef = useRef(new CharacterAnimationController());
  const [tick, setTick] = useState({ frame: 0, blinking: false });

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const step = (now: number) => {
      const dtMs = Math.min(80, now - last);
      last = now;
      const next = controllerRef.current.update(
        dtMs,
        isEntering ? 'CELEBRATING' : 'IDLE'
      );
      setTick((prev) =>
        prev.frame === next.frame && prev.blinking === next.blinking ? prev : next
      );
      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [isEntering]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  const handleEnterClick = () => {
    if (isEntering) return;
    setIsEntering(true);
    setBurstHearts(true);
    if (musicEnabled) {
      ambientAudio.playInteractChime();
    }
    window.setTimeout(() => {
      onEnterApartment(musicEnabled);
    }, 520);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.03 }}
      transition={{ duration: 0.6, ease: 'easeInOut' }}
      onMouseMove={handleMouseMove}
      className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden flex flex-col items-center justify-center px-4 py-4 sm:py-6 bg-gradient-to-br from-[#B4DFFF] via-[#F2E2FF] to-[#FFD5E9] select-none"
    >
      {/* Subtle Animated Luxury Frame Border Around Entire Welcome Viewport */}
      <div className="pointer-events-none fixed inset-2.5 sm:inset-4 z-20 rounded-[28px] sm:rounded-[36px] border border-white/75 animate-welcome-border-glow">
        <span className="absolute -top-1.5 -left-1.5 w-3 h-3 rounded-full bg-white/90 shadow-[0_0_12px_#FF9FCB]" />
        <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-white/90 shadow-[0_0_12px_#A8D8FF]" />
        <span className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-full bg-white/90 shadow-[0_0_12px_#CDBBFF]" />
        <span className="absolute -bottom-1.5 -right-1.5 w-3 h-3 rounded-full bg-white/90 shadow-[0_0_12px_#FF9FCB]" />
      </div>

      {/* Layered Dreamy Atmospheric Background with Gentle Cursor Parallax */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        {/* Atmospheric Radial Light Orbs */}
        <div
          className="absolute -top-32 -left-24 w-[460px] h-[460px] rounded-full bg-[#FF9FCB]/45 blur-3xl animate-ambient-shift transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -10}px, 0)` }}
        />
        <div
          className="absolute top-[12%] -right-28 w-[500px] h-[500px] rounded-full bg-[#A8D8FF]/55 blur-3xl transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * 16}px, ${parallax.y * -12}px, 0)` }}
        />
        <div
          className="absolute -bottom-32 left-1/3 w-[480px] h-[480px] rounded-full bg-[#CDBBFF]/50 blur-3xl transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * -10}px, ${parallax.y * 14}px, 0)` }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(255,255,255,0.45),transparent_68%)]" />

        {/* Soft Floating Pixel Clouds (Parallax Layer 1) */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * -18}px, ${parallax.y * -8}px, 0)` }}
        >
          <div
            className="absolute top-8 left-[5%] animate-welcome-cloud opacity-92"
            style={{ ['--cloud-dur' as string]: '30s', ['--cloud-delay' as string]: '0s' }}
          >
            <svg width="150" height="54" viewBox="0 0 150 54" className="pixel-crisp drop-shadow-[0_6px_14px_rgba(140,165,220,0.2)]">
              <rect x="20" y="20" width="110" height="24" rx="12" fill="#FFFBF8" />
              <rect x="44" y="6" width="60" height="26" rx="13" fill="#FFFFFF" />
              <rect x="8" y="28" width="38" height="16" rx="8" fill="#FFF8F5" />
              <rect x="104" y="28" width="34" height="16" rx="8" fill="#FFF8F5" />
            </svg>
          </div>

          <div
            className="absolute top-14 right-[6%] animate-welcome-cloud opacity-88"
            style={{ ['--cloud-dur' as string]: '36s', ['--cloud-delay' as string]: '-12s' }}
          >
            <svg width="168" height="60" viewBox="0 0 168 60" className="pixel-crisp drop-shadow-[0_6px_14px_rgba(160,145,220,0.2)]">
              <rect x="24" y="22" width="120" height="26" rx="13" fill="#FFFBF8" />
              <rect x="52" y="6" width="66" height="28" rx="14" fill="#FFFFFF" />
              <rect x="10" y="30" width="40" height="18" rx="9" fill="#FFF8F5" />
            </svg>
          </div>

          <div
            className="hidden md:block absolute top-[46%] left-[3%] animate-welcome-cloud opacity-75"
            style={{ ['--cloud-dur' as string]: '42s', ['--cloud-delay' as string]: '-20s' }}
          >
            <svg width="112" height="42" viewBox="0 0 112 42" className="pixel-crisp">
              <rect x="14" y="16" width="84" height="18" rx="9" fill="#FFFBF8" />
              <rect x="34" y="4" width="44" height="18" rx="9" fill="#FFFFFF" />
            </svg>
          </div>

          <div
            className="hidden md:block absolute bottom-[16%] right-[4%] animate-welcome-cloud opacity-72"
            style={{ ['--cloud-dur' as string]: '39s', ['--cloud-delay' as string]: '-6s' }}
          >
            <svg width="118" height="42" viewBox="0 0 118 42" className="pixel-crisp">
              <rect x="14" y="16" width="88" height="18" rx="9" fill="#FFFBF8" />
              <rect x="36" y="4" width="46" height="18" rx="9" fill="#FFFFFF" />
            </svg>
          </div>
        </div>

        {/* Tiny Twinkling Stars & Delicate Sparkles (Parallax Layer 2) */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * 12}px, ${parallax.y * 10}px, 0)` }}
        >
          {STAR_SPARKLES.map((sp, i) => (
            <div
              key={`sp-${i}`}
              className="absolute animate-twinkle"
              style={{
                left: sp.left,
                top: sp.top,
                ['--twinkle-delay' as string]: sp.delay,
                ['--twinkle-dur' as string]: '2.6s',
              }}
            >
              <svg width={sp.size} height={sp.size} viewBox="0 0 16 16" className="pixel-crisp">
                <rect x="7" y="1" width="2" height="14" fill={sp.color} />
                <rect x="1" y="7" width="14" height="2" fill={sp.color} />
                <rect x="6" y="6" width="4" height="4" fill="#FFFFFF" opacity="0.9" />
              </svg>
            </div>
          ))}
        </div>

        {/* Floating Pastel Pixel Hearts (Parallax Layer 3) */}
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out"
          style={{ transform: `translate3d(${parallax.x * 20}px, ${parallax.y * 14}px, 0)` }}
        >
          {FLOATING_HEARTS.map((h, i) => (
            <div
              key={`fh-${i}`}
              className="absolute animate-welcome-heart"
              style={{
                left: h.left,
                top: h.top,
                ['--heart-dur' as string]: h.dur,
                ['--heart-delay' as string]: h.delay,
              }}
            >
              <svg width={h.size} height={h.size} viewBox="0 0 16 16" className="pixel-crisp">
                <rect x="3" y="3" width="4" height="4" fill={h.color} />
                <rect x="9" y="3" width="4" height="4" fill={h.color} />
                <rect x="2" y="5" width="12" height="4" fill={h.color} />
                <rect x="4" y="9" width="8" height="3" fill={h.color} />
                <rect x="6" y="12" width="4" height="2" fill={h.color} />
                <rect x="4" y="4" width="2" height="2" fill="#FFFFFF" opacity="0.75" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Refined Top-Right Cozy Music Toggle */}
      <div className="fixed top-5 right-5 sm:top-7 sm:right-7 z-30">
        <button
          type="button"
          onClick={() => setMusicEnabled((v) => !v)}
          className="px-4 py-2 rounded-full bg-white/85 hover:bg-white backdrop-blur-md border border-white shadow-[0_8px_24px_rgba(160,130,210,0.2)] text-xs font-bold text-[#353E68] flex items-center gap-2 hover:scale-105 active:scale-95 transition"
          title="Toggle cozy background music on entry"
        >
          {musicEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-[#FF6FAD]" />
              <span className="hidden sm:inline">Cozy Music: ON</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-[#7D85AC]" />
              <span className="hidden sm:inline">Music Muted</span>
            </>
          )}
        </button>
      </div>

      {/* Balanced, Grand Centered Opening Composition */}
      <div className="relative z-10 w-full max-w-4xl flex flex-col items-center text-center gap-3.5 sm:gap-5 px-2">
        {/* 1. SPECTACULAR GRAND TITLE (Tagline Completely Removed!) */}
        <motion.div
          initial={{ opacity: 0, y: -26, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center"
        >
          {/* Delicate Sparkling Accents Around Title */}
          <span className="pointer-events-none hidden sm:block absolute -left-8 top-6 text-[#FFE59E] text-xl animate-twinkle drop-shadow-[0_0_8px_rgba(255,229,158,0.9)]">
            ✦
          </span>
          <span
            className="pointer-events-none hidden sm:block absolute -right-8 top-8 text-[#FF9FCB] text-lg animate-twinkle drop-shadow-[0_0_8px_rgba(255,159,203,0.9)]"
            style={{ ['--twinkle-delay' as string]: '0.8s' }}
          >
            ✦
          </span>
          <span
            className="pointer-events-none hidden sm:block absolute left-8 -bottom-1 text-[#A8D8FF] text-sm animate-twinkle"
            style={{ ['--twinkle-delay' as string]: '1.4s' }}
          >
            ✧
          </span>

          {/* Subtle Architectural Crest Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-white/85 backdrop-blur-md border border-[#F3CBE0] shadow-[0_4px_18px_rgba(255,159,203,0.22)] mb-2">
            <Sparkles className="w-3 h-3 text-[#FF6FAD]" />
            <span className="font-pixel text-[9px] sm:text-[10px] tracking-[0.26em] text-[#5B5285]">
              SRIYA&apos;S WORLD · APT 015
            </span>
            <Sparkles className="w-3 h-3 text-[#75BDF5]" />
          </div>

          {/* Dimensional Layered Luxury Display Title */}
          <div className="relative">
            {/* Soft Glow Backing */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 blur-2xl opacity-55 bg-gradient-to-r from-[#FF8CC2] via-[#CDBBFF] to-[#8CCBFF] rounded-full scale-x-95 scale-y-75"
            />
            {/* Crisp Cream Highlight Offset Layer for Subtle Dimensional Depth */}
            <h1 className="relative font-luxury-display font-extrabold tracking-tight text-4xl sm:text-6xl md:text-[66px] leading-[1.08] px-2">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 px-2 translate-y-[3px] text-white/90 select-none"
              >
                SRIYA&apos;S APARTMENT ♡
              </span>
              <span
                className="relative inline-block drop-shadow-[0_6px_22px_rgba(148,118,210,0.3)]"
                style={{
                  background:
                    'linear-gradient(115deg, #F85B9E 4%, #B57BEE 48%, #4DA6F2 96%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                SRIYA&apos;S APARTMENT{' '}
                <span className="inline-block animate-heart-beat">♡</span>
              </span>
            </h1>
          </div>
        </motion.div>

        {/* 2. PROMINENT ARCHITECTURAL PENTHOUSE SHOWCASE */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[660px]"
        >
          {/* Outer Pink & Lavender Ambient Rim Glow */}
          <div className="pointer-events-none absolute -inset-2 rounded-[40px] bg-gradient-to-r from-[#FF9FCB]/55 via-[#CDBBFF]/55 to-[#A8D8FF]/55 blur-xl opacity-75" />

          {/* Oversized Cream-White Architectural Showcase Frame */}
          <div className="relative rounded-[34px] p-2.5 sm:p-3.5 bg-gradient-to-b from-[#FFFDFB]/95 via-[#FFF6FA]/92 to-[#F5EEFF]/92 border-2 border-white shadow-[0_28px_75px_rgba(130,104,195,0.3)]">
            {/* Subtle Gold Inner Architectural Accent Frame & Corner Rosettes */}
            <div className="relative rounded-[26px] p-[2px] bg-gradient-to-br from-[#F3D3A4] via-[#FFD3E7] to-[#B8DFFF]">
              <span className="pointer-events-none absolute -top-1.5 -left-1.5 z-10 w-4 h-4 rounded-full bg-[#FFFBF8] border-2 border-[#ECC996] shadow-sm" />
              <span className="pointer-events-none absolute -top-1.5 -right-1.5 z-10 w-4 h-4 rounded-full bg-[#FFFBF8] border-2 border-[#ECC996] shadow-sm" />
              <span className="pointer-events-none absolute -bottom-1.5 -left-1.5 z-10 w-4 h-4 rounded-full bg-[#FFFBF8] border-2 border-[#ECC996] shadow-sm" />
              <span className="pointer-events-none absolute -bottom-1.5 -right-1.5 z-10 w-4 h-4 rounded-full bg-[#FFFBF8] border-2 border-[#ECC996] shadow-sm" />

              <div className="relative w-full aspect-[16/9.6] rounded-[24px] overflow-hidden bg-gradient-to-b from-[#A9DAFF] via-[#E4F2FF] to-[#FFF2F8]">
                {/* Grand Miniature Luxury Pastel Penthouse Illustration */}
                <svg
                  viewBox="0 0 680 408"
                  className="w-full h-full pixel-crisp"
                  aria-label="Sriya's luxury pastel penthouse apartment exterior"
                >
                  <defs>
                    <linearGradient id="welSky" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#A6D9FF" />
                      <stop offset="68%" stopColor="#E6F3FF" />
                      <stop offset="100%" stopColor="#FFEBF4" />
                    </linearGradient>
                    <radialGradient id="welSunGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFF7CC" stopOpacity="0.95" />
                      <stop offset="60%" stopColor="#FFE2EE" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#FFE2EE" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="welSconce" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFE8A8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#FFC8E2" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Sky & Glowing Sun */}
                  <rect x="0" y="0" width="680" height="314" fill="url(#welSky)" />
                  <circle cx="562" cy="58" r="56" fill="url(#welSunGlow)" />
                  <circle cx="562" cy="58" r="24" fill="#FFF6C8" />

                  {/* Gently Drifting Miniature Sky Clouds */}
                  <g className="animate-welcome-cloud" style={{ ['--cloud-dur' as string]: '28s' }}>
                    <rect x="52" y="24" width="76" height="16" rx="8" fill="#FFFFFF" opacity="0.88" />
                    <rect x="70" y="14" width="40" height="14" rx="7" fill="#FFFFFF" opacity="0.92" />
                    <rect x="406" y="22" width="64" height="14" rx="7" fill="#FFFFFF" opacity="0.82" />
                  </g>

                  {/* Grand Penthouse Exterior Architecture */}
                  <rect x="52" y="64" width="576" height="250" fill="#FFF4F9" />
                  {/* Crown Molding & Gold Trim */}
                  <rect x="44" y="54" width="592" height="14" rx="4" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2" />
                  <rect x="52" y="68" width="576" height="5" fill="#FFF1B8" opacity="0.8" />

                  {/* Symmetrical Fluted Pilasters with Champagne-Gold Capitals */}
                  {[52, 232, 424, 604].map((px, i) => (
                    <g key={`wpil-${i}`}>
                      <rect x={px} y="70" width="24" height="244" fill="#F8F1FF" stroke="#E7D6EC" strokeWidth="1.5" />
                      <rect x={px - 3} y="68" width="30" height="8" rx="2" fill="#ECC996" />
                      <rect x={px - 2} y="302" width="28" height="12" rx="2" fill="#E6D6F8" stroke="#E5C090" strokeWidth="1.2" />
                    </g>
                  ))}

                  {/* Scalloped Penthouse Entrance Canopy */}
                  <rect x="218" y="66" width="244" height="28" rx="7" fill="#FFAED2" stroke="#E5C090" strokeWidth="2" />
                  <rect x="226" y="72" width="228" height="10" rx="3" fill="#FFD6E8" />
                  {Array.from({ length: 10 }).map((_, i) => (
                    <rect
                      key={`wcan-${i}`}
                      x={226 + i * 23}
                      y="88"
                      width="18"
                      height="8"
                      rx="4"
                      fill={i % 2 === 0 ? '#FFFBF8' : '#D9EEFF'}
                    />
                  ))}

                  {/* Draped Miniature Twinkling Fairy Lights */}
                  <path
                    d="M 76 80 Q 154 106 232 84 M 448 84 Q 526 106 604 80"
                    fill="none"
                    stroke="#D9C2B0"
                    strokeWidth="1.3"
                  />
                  {[102, 136, 170, 204, 476, 510, 544, 578].map((fx, i) => (
                    <circle
                      key={`wfl-${i}`}
                      cx={fx}
                      cy={i % 2 === 0 ? 92 : 95}
                      r="3"
                      fill={i % 2 === 0 ? '#FFF1A8' : '#FFB3D6'}
                      className="animate-twinkle"
                    />
                  ))}

                  {/* Twin Arched Penthouse Windows with Warm Glow, Curtains & Flower Boxes */}
                  {[100, 488].map((wx, idx) => (
                    <g key={`wwin-${idx}`}>
                      <rect x={wx} y="106" width="92" height="114" rx="46" fill="#FFFBF8" stroke="#E5C090" strokeWidth="2.5" />
                      <rect x={wx + 7} y="113" width="78" height="100" rx="39" fill="#DCEEFF" />
                      {/* Warm Sunlit Interior Window Glow */}
                      <rect x={wx + 14} y="140" width="64" height="68" rx="18" fill="#FFF3C4" opacity="0.58" className="animate-ceiling-glow" />
                      {/* Soft Pastel Curtains */}
                      <path d={`M ${wx + 8} 132 L ${wx + 28} 132 L ${wx + 22} 212 L ${wx + 8} 212 Z`} fill="#FFE3F0" opacity="0.85" />
                      <path d={`M ${wx + 64} 132 L ${wx + 84} 132 L ${wx + 84} 212 L ${wx + 70} 212 Z`} fill="#FFE3F0" opacity="0.85" />
                      <line x1={wx + 46} y1="113" x2={wx + 46} y2="213" stroke="#FFFBF8" strokeWidth="2.5" />
                      <line x1={wx + 8} y1="164" x2={wx + 84} y2="164" stroke="#FFFBF8" strokeWidth="2.5" />
                      {/* Animated Flower Box */}
                      <rect x={wx - 5} y="216" width="102" height="15" rx="4" fill="#FFAED2" stroke="#E5C090" strokeWidth="1.5" />
                      <g className="animate-leaf-sway">
                        <circle cx={wx + 12} cy="212" r="6" fill="#74CF9F" />
                        <circle cx={wx + 28} cy="209" r="5.5" fill="#FF7AB8" />
                        <circle cx={wx + 46} cy="211" r="6.5" fill="#89DEB1" />
                        <circle cx={wx + 64} cy="209" r="5.5" fill="#FFF8F5" />
                        <circle cx={wx + 80} cy="212" r="6" fill="#CDBBFF" />
                      </g>
                    </g>
                  ))}

                  {/* Brushed Champagne-Gold APT 015 Plaque */}
                  <rect x="294" y="104" width="92" height="22" rx="6" fill="#353E68" stroke="#ECC996" strokeWidth="2" />
                  <text
                    x="340"
                    y="119"
                    textAnchor="middle"
                    fill="#FFF6E6"
                    fontFamily="'Silkscreen', monospace"
                    fontSize="9.5"
                    fontWeight="bold"
                  >
                    APT 015
                  </text>

                  {/* Warm Glowing Golden Wall Sconces */}
                  {[264, 416].map((lx) => (
                    <g key={`wsc-${lx}`}>
                      <circle cx={lx} cy="206" r="36" fill="url(#welSconce)" className="animate-ceiling-glow" />
                      <rect x={lx - 6} y="194" width="12" height="22" rx="4" fill="#FFF6D4" stroke="#E5C090" strokeWidth="1.8" />
                      <rect x={lx - 3} y="199" width="6" height="10" rx="2" fill="#FFE082" />
                    </g>
                  ))}

                  {/* Grand Layered Pastel Double Doors with Gold Handles */}
                  <rect x="280" y="132" width="120" height="182" rx="10" fill="#E6DBFF" stroke="#E5C090" strokeWidth="2.5" />
                  <rect x="287" y="139" width="106" height="175" rx="6" fill="#FFFBF8" />
                  {/* Transom Fanlight */}
                  <rect x="293" y="144" width="94" height="24" rx="5" fill="#FFF4CC" stroke="#E5C090" strokeWidth="1.4" />
                  {/* Symmetrical Double Door Leaves */}
                  <rect x="293" y="172" width="46" height="140" fill="#FFA8CE" stroke="#E889B4" strokeWidth="1.2" />
                  <rect x="341" y="172" width="46" height="140" fill="#FFBCD9" stroke="#E889B4" strokeWidth="1.2" />
                  <rect x="300" y="180" width="32" height="54" rx="8" fill="#E3F2FF" stroke="#FFFBF8" strokeWidth="2" />
                  <rect x="348" y="180" width="32" height="54" rx="8" fill="#E3F2FF" stroke="#FFFBF8" strokeWidth="2" />
                  {/* Gold Handles */}
                  <rect x="331" y="242" width="5" height="18" rx="2" fill="#ECC996" />
                  <rect x="344" y="242" width="5" height="18" rx="2" fill="#ECC996" />
                  {/* Heart Center Emblem */}
                  <circle cx="340" cy="206" r="10" fill="#FFFBF8" stroke="#E5C090" strokeWidth="1.3" />
                  <circle cx="337.5" cy="205" r="2.6" fill="#FF6FAD" />
                  <circle cx="342.5" cy="205" r="2.6" fill="#FF6FAD" />
                  <polygon points="335,206 345,206 340,211.5" fill="#FF6FAD" />

                  {/* Glossy Pastel Marble Porch, Gold-Inlay Runner & Botanical Borders */}
                  <rect x="0" y="314" width="680" height="94" fill="#F5EDFA" />
                  <rect x="234" y="314" width="212" height="94" fill="#FFFBF8" />
                  <rect x="238" y="314" width="4" height="94" fill="#E5C090" />
                  <rect x="438" y="314" width="4" height="94" fill="#E5C090" />
                  <rect x="0" y="314" width="96" height="94" fill="#C6F2DC" />
                  <rect x="584" y="314" width="96" height="94" fill="#C6F2DC" />

                  {/* HOME ♡ Welcome Mat */}
                  <rect x="284" y="320" width="112" height="24" rx="6" fill="#FFA8CE" stroke="#E5C090" strokeWidth="1.8" />
                  <rect x="290" y="324" width="100" height="16" rx="4" fill="#FFF5FA" />

                  {/* Symmetrical Luxury Ceramic Potted Plants */}
                  {[
                    { x: 184, pot: '#FFAED2' },
                    { x: 462, pot: '#B5DEFF' },
                  ].map((fl) => (
                    <g key={fl.x} className="animate-leaf-sway">
                      <rect x={fl.x} y="276" width="34" height="38" rx="6" fill={fl.pot} stroke="#E5C090" strokeWidth="1.5" />
                      <rect x={fl.x - 4} y="270" width="42" height="8" rx="3" fill="#FFFBF8" stroke="#E5C090" strokeWidth="1.2" />
                      <rect x={fl.x + 14} y="230" width="6" height="42" fill="#4FA67E" />
                      <ellipse cx={fl.x + 6} cy="252" rx="12" ry="7" fill="#74CF9F" transform={`rotate(-22 ${fl.x + 6} 252)`} />
                      <ellipse cx={fl.x + 28} cy="248" rx="12" ry="7" fill="#63BF8E" transform={`rotate(22 ${fl.x + 28} 248)`} />
                      <ellipse cx={fl.x + 17} cy="226" rx="11" ry="8" fill="#92E6BA" />
                      <circle cx={fl.x + 10} cy="236" r="4" fill="#FF7AB8" />
                      <circle cx={fl.x + 25} cy="246" r="3.5" fill="#FFF8F5" />
                    </g>
                  ))}

                  {/* Swaying Lawn Flowers & Gentle Ambient Sparkles */}
                  {[
                    { fx: 34, fy: 356, c: '#FF7AB8' },
                    { fx: 68, fy: 338, c: '#A8D8FF' },
                    { fx: 612, fy: 344, c: '#FF9FCB' },
                    { fx: 646, fy: 364, c: '#CDBBFF' },
                  ].map((f, i) => (
                    <g key={i} className="animate-leaf-sway-alt">
                      <rect x={f.fx} y={f.fy} width="4" height="14" fill="#4DB88C" />
                      <rect x={f.fx - 4} y={f.fy - 6} width="12" height="10" rx="4" fill={f.c} />
                      <rect x={f.fx} y={f.fy - 3} width="4" height="4" rx="2" fill="#FFF8F5" />
                    </g>
                  ))}
                  {[
                    [156, 286],
                    [524, 286],
                    [296, 128],
                    [384, 128],
                  ].map(([sx, sy], i) => (
                    <circle key={`wsp-${i}`} cx={sx} cy={sy} r="2.6" fill="#FFE8A3" className="animate-twinkle" />
                  ))}
                </svg>

                {/* Live Existing Blinking Pixel-Art Sriya Standing Proudly in Front! */}
                <div className="pointer-events-none absolute inset-x-0 bottom-3 sm:bottom-4 flex flex-col items-center">
                  <div className="mb-1 px-3 py-0.5 rounded-full bg-white/92 border border-[#F3BBD8] shadow-sm font-pixel text-[9px] text-[#353E68]">
                    Sriya ♡
                  </div>
                  <div className="relative flex items-end justify-center">
                    <div className="absolute -bottom-1 w-16 h-3 rounded-full bg-[#303B60]/20 blur-[2px]" />
                    <div className="scale-[0.86] sm:scale-[1.04] origin-bottom">
                      <CharacterSpriteHtml
                        appearance={appearance}
                        animState={isEntering ? 'CELEBRATING' : 'IDLE'}
                        direction="front"
                        frame={tick.frame}
                        blinking={tick.blinking}
                        scale={2}
                        alt="Sriya standing proudly outside her luxury pastel apartment"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* 3. EXTRAORDINARY ANIMATED ENTER CALL-TO-ACTION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="relative pt-1 flex flex-col items-center"
        >
          {/* Hover Sparkles Around Button */}
          {ctaHovered && !burstHearts && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {HOVER_SPARKLES.map((s, idx) => (
                <motion.span
                  key={idx}
                  initial={{ opacity: 0, scale: 0.4, x: s.x * 0.75, y: s.y * 0.75 }}
                  animate={{ opacity: [0, 1, 0.7], scale: [0.6, 1.25, 1], x: s.x, y: s.y }}
                  transition={{ duration: 0.45, delay: s.delay, ease: 'easeOut' }}
                  className="absolute text-base font-bold drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]"
                  style={{ color: s.color }}
                >
                  {s.sym}
                </motion.span>
              ))}
            </div>
          )}

          {/* Bursting Heart & Star Sparkles on Click */}
          {burstHearts && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {[
                { x: -112, y: -48, c: '#FF6FAD' },
                { x: -64, y: -68, c: '#A8D8FF' },
                { x: 0, y: -76, c: '#FF9FCB' },
                { x: 64, y: -64, c: '#CDBBFF' },
                { x: 112, y: -44, c: '#FF6FAD' },
                { x: -86, y: 38, c: '#75BDF5' },
                { x: 86, y: 40, c: '#FFE082' },
              ].map((b, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 1, x: 0, y: 0, scale: 0.4 }}
                  animate={{ opacity: 0, x: b.x, y: b.y, scale: 1.6 }}
                  transition={{ duration: 0.55, ease: 'easeOut' }}
                  className="absolute text-xl font-bold"
                  style={{ color: b.c }}
                >
                  {i % 2 === 0 ? '♡' : '✦'}
                </motion.span>
              ))}
            </div>
          )}

          {/* Outer Soft Ambient Button Glow */}
          <div className="relative animate-welcome-bob">
            <div className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-r from-[#FF6FAD] via-[#CDBBFF] to-[#6BC0FF] blur-md opacity-60" />
            <motion.button
              type="button"
              onClick={handleEnterClick}
              onMouseEnter={() => setCtaHovered(true)}
              onMouseLeave={() => setCtaHovered(false)}
              whileHover={{ scale: 1.055, y: -2 }}
              whileTap={{ scale: 0.96 }}
              className="relative overflow-hidden px-9 sm:px-14 py-4 sm:py-4.5 rounded-full font-pixel text-xs sm:text-sm md:text-[15px] tracking-widest text-white bg-gradient-to-r from-[#FF64A8] via-[#C686F6] to-[#63B6FA] border-2 border-white/95 shadow-[0_14px_38px_rgba(255,100,168,0.42),0_4px_14px_rgba(99,182,250,0.35)] hover:shadow-[0_18px_48px_rgba(117,189,245,0.58)] transition-shadow"
            >
              {/* Subtle Shimmering Light Sweep */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-transparent via-white/45 to-transparent animate-cta-shimmer"
              />
              <span className="relative drop-shadow-[0_1px_2px_rgba(48,59,96,0.35)]">
                ♡ ENTER MY APARTMENT ♡
              </span>
            </motion.button>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
