import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Droplet, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { BloodCellFlow } from '../components/BloodCellFlow';
import { TopStatusBar } from '../components/TopStatusBar';
import { BloodButton } from '../components/BloodButton';
import rbcImg from '../assets/rbc.webp';
import { ALL_BLOOD_GROUPS } from '../data/clinicalLocations';
import { useAuth } from '../context/AuthContext';
import { extractApiError, warmUpBackend } from '../services/api';
import type { BloodGroup } from '../types/hemoflow';

export const DonorLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  useEffect(() => {
    warmUpBackend();
  }, []);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O-');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = (): boolean => {
    if (mode === 'register' && fullName.trim().length < 2) {
      setError('Full name must be at least 2 characters.');
      return false;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid clinical email address.');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: email.trim(), password, expectedRole: 'DONOR' });
      } else {
        await register({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
          bloodGroup,
        });
      }
      navigate('/donor/profile');
    } catch (err) {
      setError(extractApiError(err, 'Authentication failed. Check credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoDonor = () => {
    setMode('login');
    setEmail('vishal@hemoflow.org');
    setPassword('Donor@2026');
    setError('');
  };

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAFAFA]">
      <BloodCellFlow direction="left" density="dense" tone="crimson" />
      <TopStatusBar />

      <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-white/40 bg-white/95 shadow-[0_30px_80px_-15px_rgba(40,5,5,0.65)] backdrop-blur-md md:grid-cols-12">
          {/* Left Hematology Telemetry Panel */}
          <div className="flex flex-col items-center justify-between border-b border-red-100 bg-gradient-to-br from-white via-[#FEF2F2] to-[#FEE2E2]/80 p-8 text-slate-900 md:col-span-5 md:border-b-0 md:border-r">
            <div className="w-full">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-[#991B1B] shadow-sm">
                <Droplet className="h-3.5 w-3.5 fill-current text-[#DC2626]" />
                <span>Chamber 01 // Donor</span>
              </span>
              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#7F1D1D]">
                DONOR ACCESS PORTAL
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Track hemoglobin vitals, 90-day recovery eligibility, and schedule verified donations.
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
                  90-Day Cycle
                </span>
                <span className="rounded-full border border-red-200 bg-white px-2.5 py-0.5">
                  Cross-Match Ready
                </span>
              </div>
            </div>

            <div className="w-full rounded-2xl border border-red-200 bg-white/90 p-3.5 text-xs shadow-sm">
              <p className="font-bold text-[#991B1B]">Seeded Donor Credential</p>
              <p className="mt-0.5 font-medium text-slate-700">Vishal · vishal@hemoflow.org · O-</p>
              <button
                type="button"
                onClick={fillDemoDonor}
                className="mt-2 inline-flex items-center rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-bold text-[#991B1B] border border-red-200 transition hover:bg-[#FEE2E2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                Autofill Demo Donor
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-8 md:col-span-7">
            <div className="mb-6 flex rounded-xl border border-red-100 bg-[#FEF2F2] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={[
                  'flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition',
                  mode === 'login'
                    ? 'bg-[#991B1B] text-white shadow-sm'
                    : 'text-[#991B1B] hover:bg-white/70',
                ].join(' ')}
              >
                Donor Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className={[
                  'flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition',
                  mode === 'register'
                    ? 'bg-[#991B1B] text-white shadow-sm'
                    : 'text-[#991B1B] hover:bg-white/70',
                ].join(' ')}
              >
                Register New Donor Account
              </button>
            </div>

            <h2 className="text-xl font-extrabold text-slate-900">
              {mode === 'login'
                ? 'Authenticate Donor Identity'
                : 'Create New Donor Profile'}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Secured with encrypted authentication &amp; clinical role verification
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-red-300 bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="donor-fullname"
                    className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    Full Legal Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      id="donor-fullname"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jordan Rivera"
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                    />
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="donor-email"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="donor-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vishal@hemoflow.org"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="donor-password"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    id="donor-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label
                    htmlFor="donor-blood-group"
                    className="mb-1 block text-xs font-bold uppercase tracking-wider text-slate-600"
                  >
                    ABO / Rh Blood Group
                  </label>
                  <div className="relative">
                    <Droplet className="absolute left-3.5 top-3 h-4 w-4 text-[#DC2626]" />
                    <select
                      id="donor-blood-group"
                      value={bloodGroup}
                      onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                      className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
                    >
                      {ALL_BLOOD_GROUPS.map((bg) => (
                        <option key={bg} value={bg}>
                          {bg}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div className="pt-2">
                <BloodButton type="submit" size="lg" fullWidth loading={loading}>
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {mode === 'login' ? 'Enter Donor Portal' : 'Register & Enter Portal'}
                  </span>
                </BloodButton>
              </div>
            </form>

            <div className="mt-5 flex items-center justify-between border-t border-red-100 pt-4 text-xs">
              <Link
                to="/"
                className="font-bold text-[#991B1B] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
              >
                Return to Portal Gateway
              </Link>
              <Link
                to="/doctor/login"
                className="font-semibold text-slate-500 hover:text-[#991B1B]"
              >
                Clinical Command Portal
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
