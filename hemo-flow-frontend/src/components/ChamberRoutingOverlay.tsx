import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ShieldCheck } from 'lucide-react';
import rbcImg from '../assets/rbc.webp';

interface ChamberRoutingOverlayProps {
  target: 'donor' | 'doctor' | null;
}

export const ChamberRoutingOverlay: React.FC<ChamberRoutingOverlayProps> = ({ target }) => {
  return (
    <AnimatePresence>
      {target && (
        <motion.div
          data-testid="chamber-routing-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_45%_50%,#7F1D1D_0%,#450A0A_55%,#2A0505_100%)]"
        >
          {/* Branching glowing arterial vessels */}
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 720"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
          >
            <defs>
              <linearGradient id="arteryGlowL" x1="100%" y1="50%" x2="0%" y2="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#991B1B" stopOpacity="0.15" />
              </linearGradient>
              <linearGradient id="arteryGlowR" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#EF4444" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#991B1B" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            <path d="M500,360 C380,350 260,210 0,80" fill="none" stroke="url(#arteryGlowL)" strokeWidth="26" />
            <path d="M500,365 C360,365 240,365 0,360" fill="none" stroke="url(#arteryGlowL)" strokeWidth="42" />
            <path d="M500,375 C380,395 250,530 0,650" fill="none" stroke="url(#arteryGlowL)" strokeWidth="24" />
            <path d="M940,360 C1060,350 1180,210 1440,80" fill="none" stroke="url(#arteryGlowR)" strokeWidth="26" />
            <path d="M940,365 C1080,365 1200,365 1440,360" fill="none" stroke="url(#arteryGlowR)" strokeWidth="42" />
            <path d="M940,375 C1060,395 1190,530 1440,650" fill="none" stroke="url(#arteryGlowR)" strokeWidth="24" />
          </svg>

          <div className="relative z-10 mx-4 grid w-full max-w-3xl grid-cols-1 items-center gap-8 rounded-3xl border border-red-400/25 bg-black/35 p-8 text-white shadow-[0_0_80px_rgba(220,38,38,0.55)] backdrop-blur-md md:grid-cols-12">
            <div className="flex justify-center md:col-span-4">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-red-400/30 bg-red-950/50 shadow-[0_0_40px_rgba(220,38,38,0.45)]">
                <img
                  src={rbcImg}
                  alt=""
                  draggable={false}
                  className="animate-cell-tumble h-24 w-24 object-contain"
                />
              </div>
            </div>

            <div className="text-center md:col-span-8 md:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-red-300/35 bg-red-950/70 px-3.5 py-1 text-xs font-bold tracking-widest text-red-200">
                <Activity className="h-3.5 w-3.5 animate-pulse text-red-400" />
                <span>
                  {target === 'donor'
                    ? 'CHAMBER 01 // DONOR ROUTING ACTIVE'
                    : 'CHAMBER 02 // CLINICAL COMMAND ROUTING ACTIVE'}
                </span>
              </div>

              <svg viewBox="0 0 400 60" className="mt-4 h-12 w-full" aria-hidden="true">
                <motion.path
                  d="M0,30 L90,30 L108,30 L118,14 L128,48 L138,8 L148,44 L158,30 L215,30 L230,30 L240,14 L250,48 L260,8 L270,44 L280,30 L400,30"
                  fill="none"
                  stroke="#FCA5A5"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeDasharray="600"
                  initial={{ strokeDashoffset: 600, opacity: 0.35 }}
                  animate={{ strokeDashoffset: 0, opacity: 1 }}
                  transition={{ duration: 1.0, ease: 'easeInOut' }}
                />
              </svg>

              <h2 className="mt-2 text-2xl font-extrabold tracking-wide text-white">
                {target === 'donor'
                  ? 'Routing to Donor Inflow & Collection Portal'
                  : 'Routing to Specialist Clinical Command'}
              </h2>
              <p className="mt-1 text-xs font-semibold tracking-wider text-red-200">
                VERIFYING BIOMETRICS &amp; SESSION CHANNEL · ENCRYPTED HANDSHAKE
              </p>

              <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-red-950/90">
                <motion.div
                  initial={{ width: '0%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 1.15, ease: 'easeInOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#DC2626] via-[#F87171] to-white shadow-[0_0_16px_rgba(248,113,113,0.9)]"
                />
              </div>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-red-200/90 md:justify-start">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>ENCRYPTED CLINICAL SESSION HANDSHAKE</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
