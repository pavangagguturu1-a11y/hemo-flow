import React, { useEffect, useState } from 'react';
import { Search, ShieldCheck, Users } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { ALL_BLOOD_GROUPS } from '../data/clinicalLocations';
import { doctorApi, extractApiError } from '../services/api';
import type { DonorRegistryItem } from '../types/hemoflow';

export const DoctorDonorsPage: React.FC = () => {
  const [donors, setDonors] = useState<DonorRegistryItem[]>([]);
  const [search, setSearch] = useState('');
  const [bloodGroup, setBloodGroup] = useState<string>('ALL');
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      doctorApi
        .getDonors(search, bloodGroup)
        .then((data) => {
          setDonors(data);
          setError('');
        })
        .catch((err) => setError(extractApiError(err, 'Unable to load donor registry')));
    }, 150);

    return () => window.clearTimeout(timer);
  }, [search, bloodGroup]);

  return (
    <PortalShell
      portal="DOCTOR"
      title="Donor Network & Registry"
      subtitle="Searchable donor roster with live ABO/Rh filtering and 90-day eligibility telemetry"
      direction="down"
    >
      <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search donor name, email, or blood group..."
              aria-label="Search donor registry"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {['ALL', ...ALL_BLOOD_GROUPS].map((bg) => (
              <button
                key={bg}
                type="button"
                onClick={() => setBloodGroup(bg)}
                className={[
                  'rounded-lg border px-2.5 py-1.5 text-xs font-bold transition',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]',
                  bloodGroup === bg
                    ? 'border-[#991B1B] bg-[#991B1B] text-white'
                    : 'border-red-100 bg-[#FEF2F2] text-[#991B1B] hover:border-[#DC2626]',
                ].join(' ')}
              >
                {bg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Users className="h-4 w-4 text-[#DC2626]" />
            <span>Registered Donors</span>
          </h2>
          <span className="rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#991B1B]">
            {donors.length} Match(es)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-red-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="py-3 pr-4">Donor ID</th>
                <th className="py-3 pr-4">Full Name</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Blood Group</th>
                <th className="py-3 pr-4">Donations</th>
                <th className="py-3">Eligibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-50">
              {donors.map((d) => (
                <tr key={d.id} className="hover:bg-[#FEF2F2]/40">
                  <td className="py-3 pr-4 font-mono text-xs font-bold text-slate-600">
                    {d.donorCode}
                  </td>
                  <td className="py-3 pr-4 font-bold text-slate-900">{d.fullName}</td>
                  <td className="py-3 pr-4 text-xs text-slate-600">{d.email}</td>
                  <td className="py-3 pr-4">
                    <span className="rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-xs font-extrabold text-[#991B1B] border border-red-200">
                      {d.bloodGroup}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-semibold text-slate-800">{d.totalDonations}</td>
                  <td className="py-3">
                    {d.eligibleNow ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>ELIGIBLE NOW</span>
                      </span>
                    ) : (
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                        {d.daysUntilEligible}d Recovery
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PortalShell>
  );
};
