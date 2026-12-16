import React, { useEffect, useState } from 'react';
import { AlertTriangle, Droplets, ShieldCheck, ThermometerSnowflake } from 'lucide-react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PortalShell } from '../components/PortalShell';
import { doctorApi, extractApiError } from '../services/api';
import type { TelemetryData } from '../types/hemoflow';

export const DoctorStoragePage: React.FC = () => {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    doctorApi
      .getTelemetry()
      .then(setTelemetry)
      .catch((err) => setError(extractApiError(err, 'Unable to load cold-storage telemetry')));
  }, []);

  return (
    <PortalShell
      portal="DOCTOR"
      title="Cold-Storage Telemetry & Shelf Alarms"
      subtitle="Cryo-vault thermal gauges (+3.2°C to +4.0°C), chamber humidity, and reserve alarms"
      direction="diagonal-up-left"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {telemetry && (
        <>
          {/* Temperature Gauges */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {telemetry.chambers.map((c) => {
              const pct = Math.min(
                100,
                Math.max(10, ((c.temperatureC - c.targetMinC) / (c.targetMaxC - c.targetMinC)) * 100)
              );
              return (
                <div
                  key={c.chamberId}
                  className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-[#FEF2F2] px-2.5 py-1 text-xs font-extrabold text-[#991B1B]">
                      {c.chamberId}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
                      {c.status}
                    </span>
                  </div>

                  <h2 className="mt-3 text-sm font-bold text-slate-900">{c.name}</h2>
                  <p className="text-xs text-slate-500">{c.storedComponent}</p>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div className="flex items-center gap-1.5 text-3xl font-black text-[#991B1B]">
                      <ThermometerSnowflake className="h-6 w-6 text-[#DC2626]" />
                      <span>+{c.temperatureC.toFixed(1)}°C</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-slate-600">
                      <Droplets className="h-3.5 w-3.5 text-sky-600" />
                      <span>{c.humidityPercent}% RH</span>
                    </div>
                  </div>

                  {/* Gauge bar */}
                  <div className="mt-3">
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-red-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#991B1B] to-[#DC2626]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
                      <span>+{c.targetMinC.toFixed(1)}°C Min</span>
                      <span>+{c.targetMaxC.toFixed(1)}°C Max</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Thermal Stability Graph */}
            <div className="lg:col-span-6 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <h3 className="mb-3 text-sm font-bold text-slate-900">
                24-Hour Cold-Chain Thermal Stability (°C)
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={telemetry.hourlySeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                    <YAxis domain={[2.0, 5.0]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="primaryVaultC"
                      name="Primary Vault (°C)"
                      stroke="#991B1B"
                      strokeWidth={3}
                    />
                    <Line
                      type="monotone"
                      dataKey="plasmaBankC"
                      name="Vault C3 (°C)"
                      stroke="#DC2626"
                      strokeWidth={2.5}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Storage Shelf Alarms */}
            <div className="lg:col-span-6 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
              <h3 className="mb-3 text-sm font-bold text-slate-900">Storage Shelf Alarms</h3>
              <div className="space-y-3">
                {telemetry.alarms.map((alarm) => (
                  <div
                    key={alarm.alarmId}
                    className={[
                      'flex items-start gap-3 rounded-xl border p-3.5 text-xs',
                      alarm.severity === 'CRITICAL'
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#991B1B]'
                        : 'border-emerald-100 bg-emerald-50/60 text-slate-800',
                    ].join(' ')}
                  >
                    {alarm.severity === 'CRITICAL' ? (
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                    ) : (
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between font-bold">
                        <span>
                          {alarm.shelfCode} · {alarm.alarmId}
                        </span>
                        <span className="text-[10px] uppercase">{alarm.timestamp}</span>
                      </div>
                      <p className="mt-1 font-medium">{alarm.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </PortalShell>
  );
};
