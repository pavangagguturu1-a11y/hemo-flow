import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, BadgeCheck, Droplet, ShieldCheck } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { useAuth } from '../context/AuthContext';
import { donorApi, extractApiError } from '../services/api';
import type { DonorProfile } from '../types/hemoflow';

const BLOOD_GROUP_LABELS: Record<string, string> = {
  'O-': 'O NEGATIVE (O-)',
  'O+': 'O POSITIVE (O+)',
  'A-': 'A NEGATIVE (A-)',
  'A+': 'A POSITIVE (A+)',
  'B-': 'B NEGATIVE (B-)',
  'B+': 'B POSITIVE (B+)',
  'AB-': 'AB NEGATIVE (AB-)',
  'AB+': 'AB POSITIVE (AB+)',
};

export const DonorProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<DonorProfile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    donorApi
      .getProfile(user.id)
      .then(setProfile)
      .catch((err) => setError(extractApiError(err, 'Unable to load donor profile')));
  }, [user]);

  return (
    <PortalShell
      portal="DONOR"
      title="Donor Profile & Blood Group Identity"
      subtitle="Verified hematology biometrics, active clearance, and resting cardiac vitals"
      direction="right"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {profile && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Card 1: Donor Identity */}
          <div className="lg:col-span-4 flex flex-col items-center justify-between rounded-2xl border border-red-100 bg-white p-6 text-center shadow-sm">
            <div className="flex flex-col items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-red-100 bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-3xl font-black text-white shadow-blood-glow">
                {profile.fullName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <h2 className="mt-4 text-xl font-extrabold text-slate-900">
                {profile.fullName}
              </h2>
              <p className="mt-0.5 text-xs font-bold tracking-wider text-slate-500">
                Donor ID: {profile.donorCode}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">{profile.email}</p>

              <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" />
                <span>{profile.totalDonations} Verified Donations</span>
              </span>
            </div>

            <div className="mt-6 w-full space-y-2.5">
              <BloodButton
                variant="outline"
                size="sm"
                fullWidth
                onClick={() => navigate('/donor/history')}
              >
                View Medical Records
              </BloodButton>
              <BloodButton
                variant="secondary"
                size="sm"
                fullWidth
                onClick={() => navigate('/donor/eligibility')}
              >
                Check Recovery Status
              </BloodButton>
            </div>
          </div>

          {/* Card 2: Prominent Blood Drop & Serology Card */}
          <div className="lg:col-span-4 flex flex-col items-center justify-between rounded-2xl border border-red-100 bg-gradient-to-b from-[#FEF2F2]/75 via-white to-white p-6 text-center shadow-sm">
            <div className="flex flex-col items-center">
              {/* Glossy 3D Crimson Blood Drop SVG */}
              <svg
                viewBox="0 0 120 150"
                className="h-28 w-24 drop-shadow-[0_12px_20px_rgba(185,28,28,0.35)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="bloodDropGrad" cx="38%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#EF4444" />
                    <stop offset="55%" stopColor="#B91C1C" />
                    <stop offset="100%" stopColor="#7F1D1D" />
                  </radialGradient>
                </defs>
                <path
                  d="M60,8 C60,8 14,68 14,98 C14,124 34,142 60,142 C86,142 106,124 106,98 C106,68 60,8 60,8 Z"
                  fill="url(#bloodDropGrad)"
                />
                <path
                  d="M42,84 C36,96 38,112 48,120"
                  fill="none"
                  stroke="#FCA5A5"
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </svg>

              <p className="mt-3 text-[11px] font-extrabold uppercase tracking-[0.2em] text-slate-500">
                BLOOD GROUP
              </p>
              <div className="mt-1 text-2xl font-black tracking-tight text-slate-900">
                {BLOOD_GROUP_LABELS[profile.bloodGroup] || profile.bloodGroup}
              </div>

              <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-red-200 bg-[#FEF2F2] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#991B1B]">
                <Droplet className="h-3 w-3 fill-current text-[#DC2626]" />
                <span>
                  {profile.bloodGroup === 'O-'
                    ? `UNIVERSAL DONOR (${profile.bloodGroup})`
                    : `VERIFIED SEROLOGY (${profile.bloodGroup})`}
                </span>
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-slate-500">
              {profile.bloodGroup === 'O-'
                ? 'O-negative red blood cells can be transfused safely in emergency trauma care across all ABO/Rh types.'
                : `Your ${profile.bloodGroup} blood group is matched in real time across regional hospital cross-match reserves.`}
            </p>
          </div>

          {/* Card 3: Health Vitals */}
          <div className="lg:col-span-4 flex flex-col justify-between rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
            <div>
              <h3 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#991B1B]">
                <Activity className="h-4 w-4 text-[#DC2626]" />
                <span>HEALTH VITALS</span>
              </h3>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-xl border border-red-100 bg-[#FEF2F2]/75 px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Droplet className="h-4 w-4 text-[#DC2626]" />
                    <span className="text-xs font-semibold text-slate-600">Hemoglobin</span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">
                    {profile.hemoglobinLevel} g/dL
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Activity className="h-4 w-4 text-[#991B1B]" />
                    <span className="text-xs font-semibold text-slate-600">Blood Pressure</span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">
                    {profile.bloodPressure}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <Activity className="h-4 w-4 text-[#DC2626]" />
                    <span className="text-xs font-semibold text-slate-600">Resting Pulse</span>
                  </div>
                  <span className="text-sm font-extrabold text-slate-900">
                    {profile.pulseBpm} bpm
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-emerald-800">Eligible Status</span>
                  </div>
                  <span className="text-sm font-extrabold text-emerald-700">
                    {profile.activeStatus}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <BloodButton fullWidth onClick={() => navigate('/donor/schedule')}>
                Schedule Next Donation
              </BloodButton>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
};
