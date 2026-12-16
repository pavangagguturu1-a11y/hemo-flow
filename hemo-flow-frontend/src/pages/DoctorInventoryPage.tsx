import React, { useEffect, useState } from 'react';
import { AlertTriangle, Droplets, ShieldCheck } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { doctorApi, extractApiError } from '../services/api';
import type { InventorySummary } from '../types/hemoflow';

export const DoctorInventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<InventorySummary | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadInventory = async () => {
    setLoading(true);
    try {
      const data = await doctorApi.getInventory();
      setInventory(data);
      setError('');
    } catch (err) {
      setError(extractApiError(err, 'Unable to load blood inventory'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInventory();
  }, []);

  return (
    <PortalShell
      portal="DOCTOR"
      title="Blood Inventory & Clinical Reserves"
      subtitle="Real-time ABO/Rh reserve levels, < 1800 mL critical threshold detection, and expiration tracking"
      direction="up"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {inventory && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Total Bank Volume
                </p>
                <p className="text-2xl font-black text-slate-900">
                  {(inventory.totalVolumeMl / 1000).toFixed(2)} Liters ({inventory.totalVolumeMl} mL)
                </p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Critical Threshold Alerts
                </p>
                <p className="text-2xl font-black text-[#DC2626]">
                  {inventory.criticalCount} Group(s) &lt; {inventory.criticalThresholdMl} mL
                </p>
              </div>
            </div>

            <BloodButton size="sm" onClick={loadInventory} loading={loading}>
              Refresh Reserves
            </BloodButton>
          </div>

          {/* 8 Blood Group Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {inventory.items.map((item) => (
              <div
                key={item.bloodGroup}
                data-testid={`inventory-card-${item.bloodGroup}`}
                className={[
                  'rounded-2xl border p-5 transition',
                  item.critical
                    ? 'border-[#DC2626] bg-[#FEF2F2] shadow-blood-glow'
                    : 'border-red-100 bg-white/95 shadow-clinical-card',
                ].join(' ')}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-base font-black text-white">
                    {item.bloodGroup}
                  </span>
                  <span
                    className={[
                      'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase',
                      item.critical
                        ? 'bg-[#DC2626] text-white'
                        : 'border border-emerald-200 bg-emerald-50 text-emerald-700',
                    ].join(' ')}
                  >
                    {item.critical ? (
                      <AlertTriangle className="h-3 w-3" />
                    ) : (
                      <ShieldCheck className="h-3 w-3" />
                    )}
                    <span>{item.status}</span>
                  </span>
                </div>

                <div className="mt-4">
                  <p className="text-2xl font-black text-slate-900">{item.unitsMl} mL</p>
                  <p className="text-xs text-slate-500">
                    Vault Temp: +{item.storageTempC.toFixed(1)}°C · Expiry: {item.expiryDaysLeft} days
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Volume Chart + Batch Table */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
                <Droplets className="h-4 w-4 text-[#DC2626]" />
                <span>Reserve Volume vs. 1800 mL Critical Floor</span>
              </h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={inventory.items}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                    <XAxis dataKey="bloodGroup" tick={{ fontSize: 12, fontWeight: 700 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <ReferenceLine y={1800} stroke="#DC2626" strokeDasharray="4 4" />
                    <Bar dataKey="unitsMl" radius={[6, 6, 0, 0]}>
                      {inventory.items.map((entry) => (
                        <Cell
                          key={entry.bloodGroup}
                          fill={entry.critical ? '#DC2626' : '#991B1B'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <h2 className="mb-3 text-sm font-bold text-slate-900">Batch Expiration &amp; Storage Ledger</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-red-100 font-bold uppercase text-slate-500">
                      <th className="py-2.5 pr-3">Group</th>
                      <th className="py-2.5 pr-3">Volume</th>
                      <th className="py-2.5 pr-3">Temp</th>
                      <th className="py-2.5 pr-3">Expiry</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-50">
                    {inventory.items.map((item) => (
                      <tr key={item.bloodGroup}>
                        <td className="py-2.5 pr-3 font-extrabold text-[#991B1B]">
                          {item.bloodGroup}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-slate-900">
                          {item.unitsMl} mL
                        </td>
                        <td className="py-2.5 pr-3 text-slate-600">
                          +{item.storageTempC.toFixed(1)}°C
                        </td>
                        <td className="py-2.5 pr-3 text-slate-700">
                          {item.expiryDaysLeft} days left
                        </td>
                        <td className="py-2.5">
                          <span
                            className={[
                              'rounded-full px-2 py-0.5 text-[10px] font-bold',
                              item.critical
                                ? 'bg-[#DC2626] text-white'
                                : 'bg-emerald-50 text-emerald-700',
                            ].join(' ')}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </PortalShell>
  );
};
