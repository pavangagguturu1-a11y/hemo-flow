import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Power, ShieldCheck } from 'lucide-react';
import { BloodCellFlow } from '../components/BloodCellFlow';
import { TopStatusBar } from '../components/TopStatusBar';
import { BloodButton } from '../components/BloodButton';
import { useAuth } from '../context/AuthContext';

export const DoctorLogoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [doctorName] = useState<string>(user?.fullName || 'DR MALLA PRAMOD');

  useEffect(() => {
    logout();
  }, [logout]);

  return (
    <div className="relative flex min-h-screen flex-col bg-white">
      {/* Matches Page 1 dense leftward blood cell stream */}
      <BloodCellFlow direction="left" density="dense" />
      <TopStatusBar />

      <main className="relative z-10 mx-auto flex w-full max-w-xl flex-1 items-center justify-center px-4 py-10">
        <div className="w-full rounded-3xl border border-red-200 bg-white/95 p-8 text-center shadow-[0_24px_60px_-15px_rgba(153,27,27,0.22)] backdrop-blur-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-red-200 bg-[#FEF2F2] text-[#DC2626]">
            <Power className="h-6 w-6" />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-[#FEF2F2] px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#991B1B]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>SESSION TERMINATED // SECURE CLINICAL LOGOUT</span>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
            Clinical Command Disconnected, {doctorName}
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Session Token Revoked · Clinical Security Verified. Cold-chain monitors remain active.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <BloodButton fullWidth onClick={() => navigate('/')}>
              Return to Portal Gateway
            </BloodButton>
            <BloodButton
              variant="outline"
              fullWidth
              onClick={() => navigate('/doctor/login')}
            >
              Re-Authorize Command
            </BloodButton>
          </div>
        </div>
      </main>
    </div>
  );
};
