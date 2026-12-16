import React, { useEffect, useState } from 'react';
import { Award, Droplets, History } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { useAuth } from '../context/AuthContext';
import { donorApi, extractApiError } from '../services/api';
import type { DonorHistory } from '../types/hemoflow';

export const DonorHistoryPage: React.FC = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<DonorHistory | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    donorApi
      .getHistory(user.id)
      .then(setHistory)
      .catch((err) => setError(extractApiError(err, 'Unable to load donation history')));
  }, [user]);

  return (
    <PortalShell
      portal="DONOR"
      title="Donation History & Lifesaver Milestones"
      subtitle="Immutable clinical ledger of past blood collections and volume tiers"
      direction="up"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {history && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* History Table */}
          <div className="lg:col-span-8 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <History className="h-4 w-4 text-[#DC2626]" />
                <span>Donation Records</span>
              </h2>
              <span className="rounded-full bg-[#FEF2F2] px-3 py-1 text-xs font-bold text-[#991B1B]">
                {history.totalDonations} Entries
              </span>
            </div>

            {history.donations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-red-200 bg-[#FEF2F2]/60 p-8 text-center text-sm text-slate-600">
                No completed donations recorded yet. Schedule your first donation to begin tracking milestones.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-red-100 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 pr-4">Date</th>
                      <th className="py-3 pr-4">Location</th>
                      <th className="py-3 pr-4">Volume</th>
                      <th className="py-3 pr-4">Hemoglobin</th>
                      <th className="py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-50">
                    {history.donations.map((d) => (
                      <tr key={d.id} className="hover:bg-[#FEF2F2]/40">
                        <td className="py-3 pr-4 font-semibold text-slate-900">
                          {d.donationDate}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{d.location}</td>
                        <td className="py-3 pr-4 font-bold text-[#991B1B]">
                          {d.volumeMl} mL
                        </td>
                        <td className="py-3 pr-4 text-slate-700">
                          {d.hemoglobinLevel.toFixed(1)} g/dL
                        </td>
                        <td className="py-3">
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            {d.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Milestones */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                <Droplets className="h-4 w-4 text-[#DC2626]" />
                <span>Total Donations</span>
              </div>
              <p className="mt-2 text-3xl font-black text-slate-900">
                {history.totalDonations}
              </p>
              <p className="text-xs text-slate-500">Verified clinical collections</p>
            </div>

            <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
                <Droplets className="h-4 w-4 text-[#DC2626]" />
                <span>Total Volume Donated</span>
              </div>
              <p className="mt-2 text-3xl font-black text-[#991B1B]">
                {history.totalLiters.toFixed(2)} Liters
              </p>
              <p className="text-xs text-slate-500">{history.totalVolumeMl} mL cumulative</p>
            </div>

            <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-[#991B1B] to-[#DC2626] p-5 text-white shadow-blood-glow">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-100">
                <Award className="h-4 w-4" />
                <span>Milestone Tier</span>
              </div>
              <p className="mt-2 text-2xl font-extrabold">{history.milestoneTier}</p>
              <p className="mt-1 text-xs text-red-100">
                Next milestone target: {history.nextMilestoneLiters.toFixed(1)} L
              </p>
            </div>
          </div>
        </div>
      )}
    </PortalShell>
  );
};
