import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, Stethoscope } from 'lucide-react';
import { BloodCellFlow } from '../components/BloodCellFlow';
import { TopStatusBar } from '../components/TopStatusBar';
import { BloodButton } from '../components/BloodButton';
import rbcImg from '../assets/rbc.webp';
import { useAuth } from '../context/AuthContext';
import { extractApiError, warmUpBackend } from '../services/api';

export const DoctorLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    warmUpBackend();
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Valid clinical email address is required.');
      return;
    }
    if (password.length < 6) {
      setError('Clinical password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      await login({ email: email.trim(), password, expectedRole: 'DOCTOR' });
      navigate('/doctor/overview');
    } catch (err) {
      setError(extractApiError(err, 'Clinical authentication failed.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoDoctor = () => {
    setEmail('malla.pramod@hemoflow.org');
    setPassword('Doctor@2026');
    setError('');
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAFAFA]">
      <BloodCellFlow direction="left" density="dense" tone="crimson" />
      <TopStatusBar />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-white/40 bg-white/95 shadow-[0_30px_80px_-15px_rgba(40,5,5,0.65)] backdrop-blur-md md:grid-cols-12">
          {/* Left Clinical Telemetry Panel */}
          <div className="flex flex-col items-center justify-between border-b border-red-100 bg-gradient-to-br from-white via-[#FEF2F2] to-[#FEE2E2]/80 p-8 text-slate-900 md:col-span-5 md:border-b-0 md:border-r">
            <div className="w-full">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#991B1B] shadow-sm">
                <Stethoscope className="h-3.5 w-3.5 text-[#DC2626]" />
                <span>Chamber 02 // Command</span>
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#7F1D1D]">
                CLINICAL COMMAND AUTHENTICATION
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Restricted physician workstation for blood reserve governance, dispatch routing, and cold-chain oversight.
              </p>
            </div>

            <div className="my-6 flex flex-col items-center">
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border border-red-200/80 bg-white/90 shadow-[0_12px_30px_-8px_rgba(185,28,28,0.25)]">
                <img
                  src={rbcImg}
                  alt=""
                  draggable={false}
                  className="animate-cell-tumble h-24 w-24 object-contain"
                />
              </div>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5 text-[10px] font-bold text-[#991B1B]">
                <span className="rounded-full border border-red-200 bg-white px-2.5 py-0.5">
                  Reserve Governance
                </span>
                <span className="rounded-full border border-red-200 bg-white px-2.5 py-0.5">
                  Live Dispatch
                </span>
              </div>
            </div>

            <div className="w-full rounded-2xl border border-red-200 bg-white/90 p-3.5 text-xs shadow-sm">
              <p className="font-bold text-[#991B1B]">Chief Hematologist Credential</p>
              <p className="mt-0.5 font-medium text-slate-700">DR MALLA PRAMOD · malla.pramod@hemoflow.org</p>
              <button
                type="button"
                onClick={fillDemoDoctor}
                className="mt-2 inline-flex items-center rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-bold text-[#991B1B] border border-red-200 transition hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                Autofill Demo Doctor
              </button>
            </div>
          </div>

          {/* Right Auth Form */}
          <div className="flex flex-col justify-center p-8 md:col-span-7">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-red-200 bg-[#FEF2F2] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#991B1B]">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>RBAC Protected · Role: DOCTOR</span>
            </span>
            <h2 className="mt-3 text-2xl font-extrabold text-slate-900">
              Sign In to Clinical Command
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              All /api/v1/doctor endpoints require authenticated physician authorization
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-300 bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="doctor-email"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Physician Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="doctor-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="malla.pramod@hemoflow.org"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="doctor-password"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Authorization Key / Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="doctor-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter clinical password"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                </div>
              </div>

              <div className="pt-2">
                <BloodButton type="submit" size="lg" fullWidth loading={loading}>
                  <ShieldCheck className="h-4 w-4" />
                  <span>Authorize &amp; Enter Command Hub</span>
                </BloodButton>
              </div>
            </form>

            <div className="mt-6 flex items-center justify-between border-t border-red-100 pt-4 text-xs">
              <Link
                to="/"
                className="font-bold text-[#991B1B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                Return to Portal Gateway
              </Link>
              <Link
                to="/donor/login"
                className="font-semibold text-slate-500 hover:text-[#991B1B]"
              >
                Donor Access Portal
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
