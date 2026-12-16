import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Droplet, Stethoscope } from 'lucide-react';
import { BloodCellFlow } from '../components/BloodCellFlow';
import { TopStatusBar } from '../components/TopStatusBar';
import { BloodButton } from '../components/BloodButton';
import { ChamberRoutingOverlay } from '../components/ChamberRoutingOverlay';

export const PortalGatewayPage: React.FC = () => {
  const navigate = useNavigate();
  const [routingTarget, setRoutingTarget] = useState<'donor' | 'doctor' | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleEnterPortal = (target: 'donor' | 'doctor') => {
    setRoutingTarget(target);
    timerRef.current = window.setTimeout(() => {
      navigate(target === 'donor' ? '/donor/login' : '/doctor/login');
    }, 1200);
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-white text-slate-900">
      <BloodCellFlow direction="left" density="dense" />
      <TopStatusBar />
      <ChamberRoutingOverlay target={routingTarget} />

      <main className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mb-10 text-center"
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-200 bg-[#FEF2F2] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#991B1B] shadow-sm">
            <Droplet className="h-3.5 w-3.5 fill-current text-[#DC2626]" />
            <span>Welcome back, Vishal</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#7F1D1D] sm:text-4xl">
            PLEASE SELECT PORTAL TO ENTER
          </h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-500 sm:text-sm">
            CHOOSE YOUR ASSIGNED ROUTING CHAMBER TO ACCESS THE OS
          </p>
        </motion.div>

        <div className="relative grid w-full max-w-4xl grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          {/* Flowing Vascular Connection Bridge behind both cards */}
          <svg
            aria-hidden="true"
            viewBox="0 0 900 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
          >
            <defs>
              <filter id="vascularSoftBlur" x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation="8" />
              </filter>
            </defs>
            <g filter="url(#vascularSoftBlur)" fill="none" strokeLinecap="round">
              <path
                d="M260,110 C380,85 520,85 640,110"
                stroke="#FCA5A5"
                strokeOpacity="0.45"
                strokeWidth="22"
              />
              <path
                d="M260,110 C380,135 520,135 640,110"
                stroke="#EF4444"
                strokeWidth="8"
                className="animate-vascular-pulse"
              />
            </g>
          </svg>

          {/* Chamber 01: Donor Card */}
          <motion.section
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="relative z-10 flex flex-col justify-between rounded-3xl border border-red-200/80 bg-white/94 p-8 text-center shadow-[0_18px_45px_-14px_rgba(153,27,27,0.22)] backdrop-blur-md transition-all duration-300 hover:border-[#DC2626] hover:bg-white hover:shadow-blood-glow"
          >
            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-white shadow-[0_0_22px_rgba(220,38,38,0.45)] ring-4 ring-red-100">
                <Droplet className="h-7 w-7 fill-current" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-wide text-[#7F1D1D]">
                LOGIN AS DONOR
              </h2>
              <p className="mt-1 text-xs font-bold tracking-wider text-slate-700">
                Chamber 01: Inflow &amp; Collection
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Donor Portal &amp; Appointment Gateway · Register &amp; Schedule Donation
              </p>
            </div>
            <div className="mt-7">
              <BloodButton size="lg" fullWidth onClick={() => handleEnterPortal('donor')}>
                Donor Portal
              </BloodButton>
            </div>
          </motion.section>

          {/* Chamber 02: Doctor Card */}
          <motion.section
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="relative z-10 flex flex-col justify-between rounded-3xl border border-red-200/80 bg-white/94 p-8 text-center shadow-[0_18px_45px_-14px_rgba(153,27,27,0.22)] backdrop-blur-md transition-all duration-300 hover:border-[#DC2626] hover:bg-white hover:shadow-blood-glow"
          >
            <div>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-white shadow-[0_0_22px_rgba(220,38,38,0.45)] ring-4 ring-red-100">
                <Stethoscope className="h-7 w-7" />
              </div>
              <h2 className="mt-5 text-xl font-extrabold tracking-wide text-[#7F1D1D]">
                LOGIN AS DOCTOR
              </h2>
              <p className="mt-1 text-xs font-bold tracking-wider text-slate-700">
                Chamber 02: Clinical Command
              </p>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Specialist Workstation · Blood Inventory &amp; Dispatch Logistics
              </p>
            </div>
            <div className="mt-7">
              <BloodButton size="lg" fullWidth onClick={() => handleEnterPortal('doctor')}>
                Doctor Portal
              </BloodButton>
            </div>
          </motion.section>
        </div>

        <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-red-200/90 bg-white/95 px-4 py-1.5 text-xs font-bold text-[#991B1B] shadow-[0_6px_20px_-6px_rgba(153,27,27,0.25)] backdrop-blur-sm">
          <svg viewBox="0 0 60 20" className="h-4 w-9 shrink-0" aria-hidden="true">
            <path
              d="M0,10 L14,10 L18,5 L22,16 L26,2 L30,15 L34,10 L60,10"
              fill="none"
              stroke="#DC2626"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-ecg-trace"
            />
          </svg>
          <span>Pulse: 72 BPM · Chamber Routing Ready</span>
        </div>
      </main>

      <footer className="relative z-10 border-t border-red-100 bg-white/90 px-6 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-[11px] font-semibold tracking-wider text-slate-500">
          <span>HEMO-FLOW v2.4 // SECURED CLINICAL GATEWAY</span>
          <span>CLINICAL TRANSFUSION NETWORK // SECURED ACCESS</span>
        </div>
      </footer>
    </div>
  );
};
