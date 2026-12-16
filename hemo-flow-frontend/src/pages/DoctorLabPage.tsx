import React from 'react';
import { Activity, Droplets, FlaskConical } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PortalShell } from '../components/PortalShell';

const CELLULAR_SERIES = [
  { batch: 'B-101', rbc: 4.85, plateletViability: 96.2, hemoglobin: 14.1, hematocrit: 42.3 },
  { batch: 'B-102', rbc: 5.08, plateletViability: 97.4, hemoglobin: 14.6, hematocrit: 43.8 },
  { batch: 'B-103', rbc: 4.92, plateletViability: 95.8, hemoglobin: 13.9, hematocrit: 41.7 },
  { batch: 'B-104', rbc: 5.24, plateletViability: 98.1, hemoglobin: 15.1, hematocrit: 45.2 },
  { batch: 'B-105', rbc: 5.12, plateletViability: 97.0, hemoglobin: 14.7, hematocrit: 44.1 },
  { batch: 'B-106', rbc: 5.19, plateletViability: 98.4, hemoglobin: 14.9, hematocrit: 44.6 },
];

export const DoctorLabPage: React.FC = () => {
  return (
    <PortalShell
      portal="DOCTOR"
      title="Hematology Lab & Cellular Analytics"
      subtitle="RBC concentration, platelet viability, hemoglobin assay, and hematocrit distribution"
      direction="diagonal-up-right"
    >
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Mean RBC Count
          </p>
          <p className="mt-2 text-3xl font-black text-[#991B1B]">5.07 M/µL</p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">Nominal Reference Band</p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Platelet Viability
          </p>
          <p className="mt-2 text-3xl font-black text-[#DC2626]">97.2%</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">Agitator Verified (+22°C)</p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Mean Hemoglobin
          </p>
          <p className="mt-2 text-3xl font-black text-slate-900">14.55 g/dL</p>
          <p className="mt-1 text-xs font-semibold text-emerald-700">Exceeds 12.5 g/dL Floor</p>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Mean Hematocrit
          </p>
          <p className="mt-2 text-3xl font-black text-[#991B1B]">43.6%</p>
          <p className="mt-1 text-xs font-semibold text-slate-500">Target 38% - 48% PCV</p>
        </div>
      </div>

      {/* Recharts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <FlaskConical className="h-4 w-4 text-[#DC2626]" />
            <span>RBC Count (M/µL) &amp; Hemoglobin (g/dL)</span>
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={CELLULAR_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                <XAxis dataKey="batch" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" domain={[4.5, 5.5]} tick={{ fontSize: 11 }} />
                <YAxis yAxisId="right" orientation="right" domain={[13, 16]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="rbc"
                  name="RBC (M/µL)"
                  stroke="#991B1B"
                  strokeWidth={3}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="hemoglobin"
                  name="Hemoglobin (g/dL)"
                  stroke="#DC2626"
                  strokeWidth={2.5}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Activity className="h-4 w-4 text-[#DC2626]" />
            <span>Platelet Viability (%)</span>
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CELLULAR_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                <XAxis dataKey="batch" tick={{ fontSize: 11 }} />
                <YAxis domain={[92, 100]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="plateletViability"
                  name="Platelet Viability %"
                  stroke="#DC2626"
                  fill="#FECACA"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-2 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
            <Droplets className="h-4 w-4 text-[#DC2626]" />
            <span>Packed Cell Volume / Hematocrit (%) by Assay Batch</span>
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={CELLULAR_SERIES}>
                <CartesianGrid strokeDasharray="3 3" stroke="#FEE2E2" />
                <XAxis dataKey="batch" tick={{ fontSize: 11 }} />
                <YAxis domain={[36, 48]} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar
                  dataKey="hematocrit"
                  name="Hematocrit %"
                  fill="#991B1B"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </PortalShell>
  );
};
