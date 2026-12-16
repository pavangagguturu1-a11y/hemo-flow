import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CircleMarker, MapContainer, Popup, TileLayer, Tooltip } from 'react-leaflet';
import { Clock, MapPin, Navigation } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { DONATION_CENTERS } from '../data/clinicalLocations';

export const DonorCentersPage: React.FC = () => {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string>(DONATION_CENTERS[0].id);

  return (
    <PortalShell
      portal="DONOR"
      title="Nearest Blood Donation Centers"
      subtitle="Interactive Leaflet network map in Chennai, India with live wait times and collection hours"
      direction="diagonal-down-right"
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Leaflet Map */}
        <div className="lg:col-span-7 overflow-hidden rounded-2xl border border-red-100 bg-white/95 p-3 shadow-clinical-card">
          <div className="h-[420px] w-full overflow-hidden rounded-xl border border-red-100 bg-red-50/40">
            <MapContainer
              center={[13.052, 80.245]}
              zoom={12}
              scrollWheelZoom={false}
              className="h-full w-full"
            >
              <TileLayer
                attribution="&copy; OpenStreetMap contributors"
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {DONATION_CENTERS.map((center) => {
                const active = center.id === selectedId;
                return (
                  <CircleMarker
                    key={center.id}
                    center={[center.lat, center.lng]}
                    radius={active ? 13 : 10}
                    pathOptions={{
                      color: '#991B1B',
                      weight: active ? 3 : 2,
                      fillColor: active ? '#DC2626' : '#EF4444',
                      fillOpacity: 0.9,
                    }}
                    eventHandlers={{
                      click: () => setSelectedId(center.id),
                    }}
                  >
                    <Tooltip direction="top" offset={[0, -8]}>
                      <span className="font-bold text-[#991B1B]">{center.name}</span>
                    </Tooltip>
                    <Popup>
                      <div className="space-y-1 text-xs">
                        <p className="font-extrabold text-[#991B1B]">{center.name}</p>
                        <p className="text-slate-600">{center.address}</p>
                        <p className="font-semibold text-slate-800">
                          {center.distanceKm} km · {center.hours}
                        </p>
                      </div>
                    </Popup>
                  </CircleMarker>
                );
              })}
            </MapContainer>
          </div>
        </div>

        {/* Centers List */}
        <div className="lg:col-span-5 space-y-3.5">
          {DONATION_CENTERS.map((center) => {
            const active = center.id === selectedId;
            return (
              <div
                key={center.id}
                onClick={() => setSelectedId(center.id)}
                className={[
                  'cursor-pointer rounded-2xl border p-4 transition-all',
                  active
                    ? 'border-[#DC2626] bg-[#FEF2F2] shadow-clinical-card'
                    : 'border-red-100 bg-white/95 hover:border-red-200',
                ].join(' ')}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-900">
                      <MapPin className="h-4 w-4 text-[#DC2626]" />
                      <span>{center.name}</span>
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">{center.address}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#991B1B] border border-red-200">
                    <Navigation className="h-3 w-3" />
                    <span>{center.distanceKm} km</span>
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                    <Clock className="h-3.5 w-3.5 text-[#991B1B]" />
                    <span>{center.hours}</span>
                  </span>
                  <span className="font-bold text-emerald-700">
                    Wait ~{center.waitMinutes} min · {center.availableSlots} slots
                  </span>
                </div>

                <div className="mt-3">
                  <BloodButton
                    size="sm"
                    variant={active ? 'primary' : 'outline'}
                    fullWidth
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/donor/schedule?center=${encodeURIComponent(center.name)}`);
                    }}
                  >
                    Schedule at This Center
                  </BloodButton>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </PortalShell>
  );
};
