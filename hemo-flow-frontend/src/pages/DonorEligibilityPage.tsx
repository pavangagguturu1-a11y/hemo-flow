import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CheckSquare, Clock, Droplet, ShieldCheck, Square } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { useAuth } from '../context/AuthContext';
import { donorApi, extractApiError } from '../services/api';
import type { EligibilityStatus } from '../types/hemoflow';

export const DonorEligibilityPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<EligibilityStatus | null>(null);
  const [checked, setChecked] = useState<Record<number, boolean>>({ 0: true, 1: true });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    donorApi
      .getEligibility(user.id)
      .then(setData)
      .catch((err) => setError(extractApiError(err, 'Unable to load eligibility countdown')));
  }, [user]);

  const progressPct = data
    ? Math.min(100, Math.round((data.daysElapsed / data.waitingPeriodDays) * 100))
    : 0;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <PortalShell
      portal="DONOR"
      title="Next Eligibility Countdown"
      subtitle="90-day clinical recovery cycle and pre-donation readiness verification"
      direction="down"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Circular Countdown Ring */}
          <div className="lg:col-span-4 flex flex-col items-center justify-between rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <svg className="h-44 w-44 -rotate-90" viewBox="0 0 160 160">
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#FEE2E2"
                  strokeWidth="12"
                />
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke="#DC2626"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-[#991B1B]">
                  {data.daysRemaining}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  {data.daysRemaining === 1 ? 'DAY LEFT' : 'DAYS REMAINING'}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                TARGET DATE
              </p>
              <p className="text-lg font-extrabold text-slate-900">{data.nextEligibleDate}</p>
            </div>

            <div className="mt-5 w-full">
              <BloodButton fullWidth onClick={() => navigate('/donor/schedule')}>
                <Clock className="h-4 w-4" />
                <span>Book Eligible Time Slot</span>
              </BloodButton>
            </div>
          </div>

          {/* Middle: Recovery & Hemoglobin Status Cards */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                HEALTH CHECKLIST
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                <CheckCircle2
                  className={`h-5 w-5 ${
                    data.eligible ? 'text-emerald-600' : 'text-[#DC2626]'
                  }`}
                />
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    {data.eligible ? 'Eligible Now' : `Eligible in ${data.daysRemaining} Days`}
                  </p>
                  <p className="text-xs text-slate-500">
                    Waiting Period: {data.waitingPeriodDays} Days ({data.daysElapsed} elapsed)
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                HEMOGLOBIN LEVEL
              </p>
              <div className="mt-2.5 flex items-center gap-2.5">
                <Droplet className="h-5 w-5 text-[#DC2626]" />
                <div>
                  <p className="text-sm font-extrabold text-slate-900">
                    Ready ({data.latestHemoglobin} g/dL)
                  </p>
                  <p className="text-xs text-slate-500">Minimum threshold: 12.5 g/dL</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-red-100 bg-[#FEF2F2]/70 p-5 shadow-sm">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
                90-DAY RECOVERY PROTOCOL
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {data.lastDonationDate
                  ? `Last verified whole-blood collection recorded on ${data.lastDonationDate}. Erythrocyte reserves replenish over 90 days.`
                  : 'No recent donation hold detected. You are cleared for immediate collection.'}
              </p>
            </div>
          </div>

          {/* Right: Pre-Donation Health Guidelines */}
          <div className="lg:col-span-4 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#991B1B]">
                <ShieldCheck className="h-4 w-4 text-[#DC2626]" />
                <span>PRE-DONATION GUIDELINES</span>
              </h2>
              <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[11px] font-bold text-[#991B1B]">
                {Object.values(checked).filter(Boolean).length}/{data.checklist.length}
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {data.checklist.map((item, idx) => {
                const isDone = Boolean(checked[idx]);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    className={[
                      'flex w-full items-start gap-2.5 rounded-xl border p-3 text-left text-xs transition',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]',
                      isDone
                        ? 'border-red-200 bg-[#FEF2F2] text-slate-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-red-200',
                    ].join(' ')}
                  >
                    {isDone ? (
                      <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                    ) : (
                      <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    )}
                    <span className="font-medium leading-relaxed">{item}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
};
