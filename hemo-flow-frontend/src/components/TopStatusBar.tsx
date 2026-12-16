import React from 'react';
import { Link } from 'react-router-dom';
import { Droplets, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const TopStatusBar: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-red-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2.5 rounded-xl px-2 py-1 transition hover:bg-[#FEF2F2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-white shadow-sm">
            <Droplets className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <span className="text-sm font-extrabold tracking-wider text-[#991B1B]">
              HEMO-FLOW
            </span>
            <span className="hidden text-xs font-medium tracking-wide text-slate-500 sm:inline">
              {' '}
              // HEMATOLOGY TRANSFUSION LOGISTICS OS
            </span>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-wide">
          <span
            data-testid="status-clinical-os"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-800"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
            <span>CLINICAL OS READY</span>
          </span>

          {user && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-[#FEF2F2] px-2.5 py-1 text-[#991B1B]">
              <ShieldCheck className="h-3 w-3" />
              <span>
                {user.role === 'DOCTOR'
                  ? `${user.fullName.toUpperCase()} · CLINICAL COMMAND`
                  : `${user.fullName.toUpperCase()} · ${user.bloodGroup}`}
              </span>
            </span>
          )}
        </div>
      </div>
    </header>
  );
};
