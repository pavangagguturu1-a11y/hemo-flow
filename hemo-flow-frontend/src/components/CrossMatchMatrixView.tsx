import React, { useState } from 'react';
import { CheckCircle2, Droplet, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import type { BloodGroup, CrossMatchMatrix } from '../types/hemoflow';

interface CrossMatchMatrixViewProps {
  data: CrossMatchMatrix;
  highlightBloodGroup?: BloodGroup;
}

export const CrossMatchMatrixView: React.FC<CrossMatchMatrixViewProps> = ({
  data,
  highlightBloodGroup,
}) => {
  const [selectedPair, setSelectedPair] = useState<{
    donor: string;
    recipient: string;
    compatible: boolean;
  }>({
    donor: highlightBloodGroup || 'O-',
    recipient: 'A+',
    compatible: Boolean(data.matrix[highlightBloodGroup || 'O-']?.['A+']),
  });

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="xl:col-span-2 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              8x8 Red Cell Cross-Matching Matrix
            </h2>
            <p className="text-xs text-slate-500">
              Rows represent Donor blood group · Columns represent Recipient blood group
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 border border-emerald-200">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Compatible</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-slate-500 border border-slate-200">
              <XCircle className="h-3.5 w-3.5" />
              <span>Incompatible</span>
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-center text-xs">
            <thead>
              <tr>
                <th className="border border-red-100 bg-[#FEF2F2] p-2.5 text-left font-bold text-[#991B1B]">
                  Donor \ Recip
                </th>
                {data.bloodGroups.map((recipient) => (
                  <th
                    key={recipient}
                    className={[
                      'border border-red-100 p-2.5 font-extrabold',
                      highlightBloodGroup === recipient
                        ? 'bg-[#991B1B] text-white'
                        : 'bg-[#FEF2F2] text-[#991B1B]',
                    ].join(' ')}
                  >
                    {recipient}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.bloodGroups.map((donor) => {
                const isHighlightedDonor = highlightBloodGroup === donor;
                return (
                  <tr key={donor}>
                    <th
                      className={[
                        'border border-red-100 p-2.5 text-left font-extrabold',
                        isHighlightedDonor
                          ? 'bg-[#991B1B] text-white'
                          : 'bg-[#FEF2F2]/60 text-slate-800',
                      ].join(' ')}
                    >
                      {donor}
                    </th>
                    {data.bloodGroups.map((recipient) => {
                      const compatible = Boolean(data.matrix[donor]?.[recipient]);
                      const isSelected =
                        selectedPair.donor === donor && selectedPair.recipient === recipient;

                      return (
                        <td
                          key={`${donor}-${recipient}`}
                          className={[
                            'border border-red-100 p-1.5',
                            isHighlightedDonor ? 'bg-red-50/50' : '',
                          ].join(' ')}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedPair({ donor, recipient, compatible })}
                            aria-label={`Donor ${donor} to Recipient ${recipient}: ${
                              compatible ? 'Compatible' : 'Incompatible'
                            }`}
                            className={[
                              'mx-auto flex h-8 w-8 items-center justify-center rounded-lg transition-all',
                              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]',
                              compatible
                                ? 'bg-red-100 text-[#991B1B] hover:bg-[#DC2626] hover:text-white'
                                : 'bg-slate-50 text-slate-300 hover:bg-slate-100',
                              isSelected ? 'ring-2 ring-[#991B1B] scale-105' : '',
                            ].join(' ')}
                          >
                            {compatible ? (
                              <Droplet className="h-4 w-4 fill-current" />
                            ) : (
                              <span className="text-[11px] font-bold">·</span>
                            )}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compatibility Inspector & Serology Log */}
      <div className="space-y-5">
        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#991B1B]">
            {selectedPair.compatible ? (
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
            ) : (
              <ShieldAlert className="h-4 w-4 text-red-600" />
            )}
            <span>Pair Serology Inspector</span>
          </div>
          <div className="mt-3 rounded-xl border border-red-100 bg-[#FEF2F2] p-4">
            <div className="flex items-center justify-between text-sm font-bold text-slate-800">
              <span>Donor: {selectedPair.donor}</span>
              <span className="text-slate-400">//</span>
              <span>Recipient: {selectedPair.recipient}</span>
            </div>
            <p
              className={[
                'mt-2 text-xs font-extrabold uppercase tracking-wide',
                selectedPair.compatible ? 'text-emerald-700' : 'text-[#DC2626]',
              ].join(' ')}
            >
              {selectedPair.compatible
                ? 'COMPATIBLE FOR RBC TRANSFUSION'
                : 'INCOMPATIBLE · HEMOLYTIC RISK'}
            </p>
            <p className="mt-1.5 text-xs text-slate-600">
              {selectedPair.compatible
                ? 'Major cross-match cleared under ABO/RhD red cell antigen protocol.'
                : 'Donor erythrocyte antigens react with recipient plasma isoagglutinins.'}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <h3 className="text-sm font-bold text-slate-900">Recent Serology Approvals</h3>
          <div className="mt-3 space-y-2.5">
            {data.recentApprovals.map((item) => (
              <div
                key={item.sampleId}
                className="rounded-xl border border-red-100 bg-slate-50/70 p-3 text-xs"
              >
                <div className="flex items-center justify-between font-bold">
                  <span className="text-slate-900">
                    {item.sampleId} ({item.donorBloodGroup} to {item.recipientBloodGroup})
                  </span>
                  <span
                    className={[
                      'rounded-full px-2 py-0.5 text-[10px] font-extrabold',
                      item.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-red-100 text-[#991B1B]',
                    ].join(' ')}
                  >
                    {item.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">{item.antibodyScreen}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">Verified: {item.verifiedBy}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
