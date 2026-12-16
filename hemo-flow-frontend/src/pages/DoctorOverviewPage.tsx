import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Database,
  Droplets,
  FlaskConical,
  Grid2x2,
  ThermometerSnowflake,
  Truck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CircleMarker, MapContainer, Polyline, TileLayer, Tooltip } from 'react-leaflet';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { BLOOD_BANK_HUB, PARTNER_HOSPITALS } from '../data/clinicalLocations';
import { useAuth } from '../context/AuthContext';
import { doctorApi, extractApiError } from '../services/api';
import type {
  CrossMatchMatrix,
  DispatchLogItem,
  InventorySummary,
  TelemetryData,
} from '../types/hemoflow';

const LAB_SPARK_DATA = [
  { label: '08:00', rbc: 4.9, hb: 14.2 },
  { label: '10:00', rbc: 5.1, hb: 14.5 },
  { label: '12:00', rbc: 5.0, hb: 14.4 },
  { label: '14:00', rbc: 5.2, hb: 14.8 },
  { label: '16:00', rbc: 5.1, hb: 14.6 },
];

export const DoctorOverviewPage: React.FC = () => {
  const navigate = useNavigate();
  const { apiLogs } = useAuth();
  const [inventory, setInventory] = useState<InventorySummary | null>(null);
  const [dispatches, setDispatches] = useState<DispatchLogItem[]>([]);
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [crossMatch, setCrossMatch] = useState<CrossMatchMatrix | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      doctorApi.getInventory(),
      doctorApi.getDispatchLogs(),
      doctorApi.getTelemetry(),
      doctorApi.getCrossMatch(),
    ])
      .then(([inv, disp, tel, xm]) => {
        setInventory(inv);
        setDispatches(disp);
        setTelemetry(tel);
        setCrossMatch(xm);
      })
      .catch((err) => setError(extractApiError(err, 'Unable to synchronize Clinical Command data')));
  }, []);

  return (
    <PortalShell
      portal="DOCTOR"
      title="Clinical Command Overview Hub"
      subtitle="Unified hematology reserves, live transfusion dispatch map, cold-chain telemetry, and API/DB audit stream"
      direction="right"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      {/* 1. Blood Reserves Strip */}
      <section className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Droplets className="h-4 w-4 text-[#DC2626]" />
              <span>Blood Reserves Status (All 8 ABO/Rh Groups)</span>
            </h2>
            <p className="text-xs text-slate-500">
              Threshold alert triggers automatically below 1,800 mL
            </p>
          </div>
          <BloodButton size="sm" variant="outline" onClick={() => navigate('/doctor/inventory')}>
            Open Full Inventory
          </BloodButton>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {inventory?.items.map((item) => (
            <div
              key={item.bloodGroup}
              className={[
                'rounded-xl border p-3 text-center transition',
                item.critical
                  ? 'border-[#DC2626] bg-[#FEF2F2] shadow-[0_0_16px_rgba(220,38,38,0.2)]'
                  : 'border-red-100 bg-white',
              ].join(' ')}
            >
              <div className="text-lg font-black text-[#991B1B]">{item.bloodGroup}</div>
              <div className="mt-1 text-xs font-extrabold text-slate-900">
                {item.unitsMl} mL
              </div>
              <span
                className={[
                  'mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase',
                  item.critical
                    ? 'bg-[#DC2626] text-white'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200',
                ].join(' ')}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Live Dispatch Map + Cold-Chain Telemetry */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Truck className="h-4 w-4 text-[#DC2626]" />
              <span>Live Transfusion Dispatch Map</span>
            </h2>
            <BloodButton size="sm" variant="outline" onClick={() => navigate('/doctor/dispatch')}>
              Dispatch Console
            </BloodButton>
          </div>

          <div className="h-60 w-full overflow-hidden rounded-xl border border-red-100">
            <MapContainer
              center={[BLOOD_BANK_HUB.lat, BLOOD_BANK_HUB.lng]}
              zoom={12}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <CircleMarker
                center={[BLOOD_BANK_HUB.lat, BLOOD_BANK_HUB.lng]}
                radius={11}
                pathOptions={{ color: '#991B1B', fillColor: '#991B1B', fillOpacity: 1 }}
              >
                <Tooltip>{BLOOD_BANK_HUB.name}</Tooltip>
              </CircleMarker>

              {PARTNER_HOSPITALS.map((hosp) => (
                <React.Fragment key={hosp.id}>
                  <Polyline
                    positions={[
                      [BLOOD_BANK_HUB.lat, BLOOD_BANK_HUB.lng],
                      [hosp.lat, hosp.lng],
                    ]}
                    pathOptions={{ color: '#DC2626', weight: 2.5, dashArray: '6 6' }}
                  />
                  <CircleMarker
                    center={[hosp.lat, hosp.lng]}
                    radius={8}
                    pathOptions={{ color: '#DC2626', fillColor: '#FEF2F2', fillOpacity: 0.95 }}
                  >
                    <Tooltip>{hosp.name}</Tooltip>
                  </CircleMarker>
                </React.Fragment>
              ))}
            </MapContainer>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {dispatches.slice(0, 2).map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between rounded-xl border border-red-100 bg-[#FEF2F2]/70 px-3 py-2 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{d.hospitalName}</p>
                  <p className="text-slate-500">
                    {d.bloodGroup} · {d.unitsMl} mL
                  </p>
                </div>
                <span className="rounded-full bg-[#991B1B] px-2.5 py-1 text-[10px] font-bold text-white">
                  ETA {d.etaMinutes}m
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Cold-Chain Telemetry */}
        <section className="lg:col-span-5 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <ThermometerSnowflake className="h-4 w-4 text-[#DC2626]" />
              <span>Cold-Chain Telemetry</span>
            </h2>
            <BloodButton size="sm" variant="outline" onClick={() => navigate('/doctor/storage')}>
              Vault Gauges
            </BloodButton>
          </div>

          <div className="space-y-2.5">
            {telemetry?.chambers.map((c) => (
              <div
                key={c.chamberId}
                className="flex items-center justify-between rounded-xl border border-red-100 bg-[#FEF2F2]/60 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{c.name}</p>
                  <p className="text-slate-500">Humidity: {c.humidityPercent}%</p>
                </div>
                <div className="text-right">
                  <p className="text-base font-black text-[#991B1B]">
                    +{c.temperatureC.toFixed(1)}°C
                  </p>
                  <span className="text-[10px] font-bold text-emerald-700">{c.status}</span>
                </div>
              </div>
            ))}
          </div>

          {telemetry?.alarms
            .filter((a) => a.severity === 'CRITICAL')
            .slice(0, 1)
            .map((alarm) => (
              <div
                key={alarm.alarmId}
                className="mt-3 flex items-start gap-2 rounded-xl border border-red-300 bg-[#FEF2F2] p-3 text-xs font-semibold text-[#991B1B]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]" />
                <span>{alarm.message}</span>
              </div>
            ))}
        </section>
      </div>

      {/* 3. Mini-Charts + Cross-Match Preview + Full-Stack API/DB Logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Hematology Mini-Charts */}
        <section className="lg:col-span-4 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <FlaskConical className="h-4 w-4 text-[#DC2626]" />
              <span>Cellular &amp; Hematology</span>
            </h2>
            <BloodButton size="sm" variant="ghost" onClick={() => navigate('/doctor/lab')}>
              Lab Charts
            </BloodButton>
          </div>
          <div className="h-40 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={LAB_SPARK_DATA}>
                <XAxis dataKey="label" tick={{ fontSize: 10 }} />
                <YAxis domain={[4.5, 5.5]} tick={{ fontSize: 10 }} width={28} />
                <RechartsTooltip />
                <Area
                  type="monotone"
                  dataKey="rbc"
                  stroke="#DC2626"
                  fill="#FECACA"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 h-24 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventory?.items || []}>
                <XAxis dataKey="bloodGroup" tick={{ fontSize: 10 }} />
                <Bar dataKey="unitsMl" fill="#991B1B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Cross-Match Preview */}
        <section className="lg:col-span-4 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Grid2x2 className="h-4 w-4 text-[#DC2626]" />
              <span>Cross-Match Preview</span>
            </h2>
            <BloodButton size="sm" variant="ghost" onClick={() => navigate('/doctor/cross-match')}>
              Full Matrix
            </BloodButton>
          </div>
          <div className="space-y-2">
            {crossMatch?.recentApprovals.map((xm) => (
              <div
                key={xm.sampleId}
                className="flex items-center justify-between rounded-xl border border-red-100 bg-slate-50 px-3 py-2 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">
                    {xm.donorBloodGroup} compatible with {xm.recipientBloodGroup}
                  </span>
                  <p className="text-[11px] text-slate-500">{xm.sampleId}</p>
                </div>
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-[10px] font-bold',
                    xm.compatible
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-[#991B1B]',
                  ].join(' ')}
                >
                  {xm.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Full-Stack API/DB Logs */}
        <section className="lg:col-span-4 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <Database className="h-4 w-4 text-[#DC2626]" />
              <span>Clinical Audit Stream</span>
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
              <Activity className="h-3 w-3" />
              <span>LIVE AUDIT</span>
            </span>
          </div>

          <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 font-mono text-[11px]">
            {apiLogs.length === 0 ? (
              <p className="text-slate-400">Listening for REST API transactions...</p>
            ) : (
              apiLogs.slice(0, 10).map((log) => (
                <div
                  key={log.id}
                  className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5"
                >
                  <span className="truncate font-semibold text-slate-800">
                    <span className="text-[#991B1B]">{log.method}</span> {log.endpoint}
                  </span>
                  <span className="ml-2 shrink-0 text-emerald-700">
                    {log.status} · {log.durationMs}ms
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </PortalShell>
  );
};
