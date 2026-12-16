import React, { useEffect, useState } from 'react';
import { Clock, Send, Truck } from 'lucide-react';
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { ALL_BLOOD_GROUPS, BLOOD_BANK_HUB, PARTNER_HOSPITALS } from '../data/clinicalLocations';
import { doctorApi, extractApiError } from '../services/api';
import type { BloodGroup, DispatchLogItem } from '../types/hemoflow';

export const DoctorDispatchPage: React.FC = () => {
  const [logs, setLogs] = useState<DispatchLogItem[]>([]);
  const [hospitalName, setHospitalName] = useState(PARTNER_HOSPITALS[0].name);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>('O+');
  const [unitsMl, setUnitsMl] = useState(450);
  const [etaMinutes, setEtaMinutes] = useState(14);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadDispatch = () => {
    doctorApi
      .getDispatchLogs()
      .then(setLogs)
      .catch((err) => setError(extractApiError(err, 'Unable to load dispatch logs')));
  };

  useEffect(() => {
    loadDispatch();
  }, []);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const created = await doctorApi.createDispatch({
        hospitalName,
        bloodGroup,
        unitsMl: Number(unitsMl),
        etaMinutes: Number(etaMinutes),
      });
      setLogs((prev) => [created, ...prev]);
    } catch (err) {
      setError(extractApiError(err, 'Dispatch request failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalShell
      portal="DOCTOR"
      title="Transfusion Routing & Live Dispatch"
      subtitle="Chennai, India hospital routing vectors, active cryo-transport ETAs, and blood reserve dispatch console"
      direction="diagonal-down-right"
    >
      {error && (
        <div className="rounded-xl border border-red-300 bg-[#FEF2F2] p-4 text-sm font-semibold text-[#991B1B]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Map + Active ETA Cards */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-2xl border border-red-100 bg-white/95 p-4 shadow-clinical-card">
            <div className="h-[390px] w-full overflow-hidden rounded-xl border border-red-100">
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
                  radius={12}
                  pathOptions={{ color: '#991B1B', fillColor: '#991B1B', fillOpacity: 1 }}
                >
                  <Tooltip permanent direction="top">
                    <span className="font-bold text-[#991B1B]">Chennai Central Vault Hub</span>
                  </Tooltip>
                </CircleMarker>

                {PARTNER_HOSPITALS.map((hosp) => (
                  <React.Fragment key={hosp.id}>
                    <Polyline
                      positions={[
                        [BLOOD_BANK_HUB.lat, BLOOD_BANK_HUB.lng],
                        [hosp.lat, hosp.lng],
                      ]}
                      pathOptions={{ color: '#DC2626', weight: 3, dashArray: '8 6' }}
                    />
                    <CircleMarker
                      center={[hosp.lat, hosp.lng]}
                      radius={9}
                      pathOptions={{ color: '#DC2626', fillColor: '#FEF2F2', fillOpacity: 0.95 }}
                    >
                      <Popup>
                        <div className="text-xs">
                          <p className="font-bold text-[#991B1B]">{hosp.name}</p>
                          <p className="text-slate-600">{hosp.traumaLevel}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  </React.Fragment>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {logs.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-red-100 bg-white/95 p-4 shadow-clinical-card"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#991B1B]">{item.bloodGroup}</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[#DC2626]">
                    <Clock className="h-3 w-3" />
                    <span>{item.etaMinutes} min ETA</span>
                  </span>
                </div>
                <p className="mt-2 truncate text-sm font-extrabold text-slate-900">
                  {item.hospitalName}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">
                  {item.unitsMl} mL · {item.status}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Dispatch Form */}
        <form
          onSubmit={handleDispatch}
          className="lg:col-span-4 h-fit space-y-4 rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card"
        >
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Truck className="h-4 w-4 text-[#DC2626]" />
            <span>Initiate Emergency Dispatch</span>
          </h2>

          <div>
            <label
              htmlFor="dispatch-hospital"
              className="mb-1 block text-xs font-bold uppercase text-slate-600"
            >
              Destination Hospital
            </label>
            <select
              id="dispatch-hospital"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold focus:border-[#DC2626] focus:outline-none"
            >
              {PARTNER_HOSPITALS.map((h) => (
                <option key={h.id} value={h.name}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="dispatch-bg"
                className="mb-1 block text-xs font-bold uppercase text-slate-600"
              >
                Blood Group
              </label>
              <select
                id="dispatch-bg"
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold focus:border-[#DC2626] focus:outline-none"
              >
                {ALL_BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="dispatch-units"
                className="mb-1 block text-xs font-bold uppercase text-slate-600"
              >
                Volume (mL)
              </label>
              <input
                id="dispatch-units"
                type="number"
                min={150}
                max={2500}
                step={50}
                value={unitsMl}
                onChange={(e) => setUnitsMl(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold focus:border-[#DC2626] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="dispatch-eta"
              className="mb-1 block text-xs font-bold uppercase text-slate-600"
            >
              Courier ETA (Minutes)
            </label>
            <input
              id="dispatch-eta"
              type="number"
              min={1}
              max={240}
              value={etaMinutes}
              onChange={(e) => setEtaMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold focus:border-[#DC2626] focus:outline-none"
            />
          </div>

          <BloodButton type="submit" fullWidth loading={loading}>
            <Send className="h-4 w-4" />
            <span>Dispatch Cryo-Courier</span>
          </BloodButton>
        </form>
      </div>

      {/* Dispatch Log Table */}
      <div className="rounded-2xl border border-red-100 bg-white/95 p-5 shadow-clinical-card">
        <h3 className="mb-3 text-sm font-bold text-slate-900">Transfusion Dispatch Ledger</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-red-100 font-bold uppercase text-slate-500">
                <th className="py-2.5 pr-4">Log ID</th>
                <th className="py-2.5 pr-4">Hospital</th>
                <th className="py-2.5 pr-4">Blood Group</th>
                <th className="py-2.5 pr-4">Volume</th>
                <th className="py-2.5 pr-4">ETA</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-50">
              {logs.map((item) => (
                <tr key={item.id}>
                  <td className="py-2.5 pr-4 font-mono font-bold text-slate-600">#{item.id}</td>
                  <td className="py-2.5 pr-4 font-bold text-slate-900">{item.hospitalName}</td>
                  <td className="py-2.5 pr-4 font-extrabold text-[#991B1B]">
                    {item.bloodGroup}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold">{item.unitsMl} mL</td>
                  <td className="py-2.5 pr-4">{item.etaMinutes} min</td>
                  <td className="py-2.5">
                    <span className="rounded-full bg-[#FEF2F2] px-2.5 py-0.5 text-[10px] font-bold text-[#991B1B] border border-red-200">
                      {item.status}
                    </span>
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
