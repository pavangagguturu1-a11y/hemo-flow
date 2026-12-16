import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Droplet, MapPin } from 'lucide-react';
import { PortalShell } from '../components/PortalShell';
import { BloodButton } from '../components/BloodButton';
import { DONATION_CENTERS } from '../data/clinicalLocations';
import { useAuth } from '../context/AuthContext';
import { donorApi, extractApiError } from '../services/api';
import type { AppointmentItem } from '../types/hemoflow';

const TIME_SLOTS = ['09:00 AM', '10:30 AM', '01:00 PM', '03:30 PM', '05:00 PM'];
const DONATION_TYPES = ['Whole Blood', 'Double Red Cells', 'Platelets', 'Plasma'];
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getDefaultFutureDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 15);
  return d;
}

export const DonorSchedulePage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCenter = searchParams.get('center') || DONATION_CENTERS[0].name;

  const defaultDate = useMemo(() => getDefaultFutureDate(), []);
  const [centerName, setCenterName] = useState(initialCenter);
  const [appointmentDate, setAppointmentDate] = useState(toIsoDate(defaultDate));
  const [calendarMonth, setCalendarMonth] = useState(
    new Date(defaultDate.getFullYear(), defaultDate.getMonth(), 1)
  );
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [donationType, setDonationType] = useState(DONATION_TYPES[0]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [confirmed, setConfirmed] = useState<AppointmentItem | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  useEffect(() => {
    if (!user) return;
    donorApi
      .getAppointments(user.id)
      .then(setAppointments)
      .catch(() => {
        /* non-blocking */
      });
  }, [user]);

  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDayOffset = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string; day: number; disabled: boolean } | null> = [];
    for (let i = 0; i < firstDayOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIsoDate(new Date(year, month, d));
      cells.push({ iso, day: d, disabled: iso < todayIso });
    }
    return cells;
  }, [calendarMonth, todayIso]);

  const monthLabel = calendarMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setError('');

    if (!centerName || !appointmentDate || !timeSlot || !donationType) {
      setError('All appointment fields are required.');
      return;
    }

    setLoading(true);
    try {
      const created = await donorApi.scheduleAppointment(user.id, {
        centerName,
        appointmentDate,
        timeSlot,
        donationType,
      });
      setConfirmed(created);
      setAppointments((prev) => [...prev, created]);
    } catch (err) {
      setError(extractApiError(err, 'Unable to schedule appointment'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PortalShell
      portal="DONOR"
      title="Schedule Donation Appointment"
      subtitle="Reserve your chair, preferred calendar date, time slot, and collection modality"
      direction="diagonal-up-right"
    >
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-[#FEF2F2] px-4 py-2.5 text-xs font-semibold text-[#991B1B]"
        >
          {error}
        </div>
      )}

      {confirmed && (
        <div
          data-testid="appointment-confirmation"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          <div>
            <p className="font-bold">Appointment Confirmed (#{confirmed.id})</p>
            <p>
              {confirmed.centerName} on {confirmed.appointmentDate} at {confirmed.timeSlot} (
              {confirmed.donationType})
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Column 1: Center, Date Input, Time Slot & Modality */}
        <div className="lg:col-span-4 space-y-4 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <div>
            <label
              htmlFor="schedule-center"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Select Donation Center
            </label>
            <select
              id="schedule-center"
              value={centerName}
              onChange={(e) => setCenterName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
            >
              {DONATION_CENTERS.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name} ({c.distanceKm} km)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="schedule-date"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Select Date
            </label>
            <input
              id="schedule-date"
              type="date"
              min={todayIso}
              value={appointmentDate}
              onChange={(e) => setAppointmentDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600">
              Select Time Slot
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={[
                    'rounded-lg border px-2.5 py-1.5 text-xs font-bold transition',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]',
                    timeSlot === slot
                      ? 'border-[#991B1B] bg-[#991B1B] text-white shadow-sm'
                      : 'border-red-100 bg-[#FEF2F2] text-[#991B1B] hover:border-[#DC2626]',
                  ].join(' ')}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="schedule-type"
              className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Donation Type
            </label>
            <select
              id="schedule-type"
              value={donationType}
              onChange={(e) => setDonationType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold focus:border-[#DC2626] focus:outline-none focus:ring-2 focus:ring-red-200"
            >
              {DONATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Column 2: Interactive Calendar Grid matching Page 07 */}
        <div className="lg:col-span-4 rounded-2xl border border-red-100 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (m) => new Date(m.getFullYear(), m.getMonth() - 1, 1)
                )
              }
              className="rounded-lg border border-red-100 px-2.5 py-1 text-xs font-bold text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              Prev
            </button>
            <span className="text-sm font-extrabold text-slate-900">{monthLabel}</span>
            <button
              type="button"
              onClick={() =>
                setCalendarMonth(
                  (m) => new Date(m.getFullYear(), m.getMonth() + 1, 1)
                )
              }
              className="rounded-lg border border-red-100 px-2.5 py-1 text-xs font-bold text-[#991B1B] hover:bg-[#FEF2F2]"
            >
              Next
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-slate-400">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
            {calendarDays.map((cell, idx) =>
              cell ? (
                <button
                  key={cell.iso}
                  type="button"
                  disabled={cell.disabled}
                  onClick={() => setAppointmentDate(cell.iso)}
                  className={[
                    'h-9 rounded-lg font-bold transition',
                    cell.iso === appointmentDate
                      ? 'bg-[#DC2626] text-white shadow-sm'
                      : cell.disabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : 'text-slate-700 hover:bg-[#FEF2F2] hover:text-[#991B1B]',
                  ].join(' ')}
                >
                  {cell.day}
                </button>
              ) : (
                <span key={`empty-${idx}`} />
              )
            )}
          </div>
        </div>

        {/* Column 3: Appointment Summary & Upcoming */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl border border-red-200 bg-gradient-to-br from-[#FEF2F2] to-white p-5 shadow-sm">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-[#991B1B]">
              APPOINTMENT SUMMARY
            </h3>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-[#DC2626]" />
                <span className="font-bold text-slate-900">{centerName}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Calendar className="h-4 w-4 text-[#DC2626]" />
                <span className="font-semibold text-slate-700">{appointmentDate}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-[#DC2626]" />
                <span className="font-semibold text-slate-700">{timeSlot}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Droplet className="h-4 w-4 text-[#DC2626]" />
                <span className="font-semibold text-slate-700">
                  {donationType} · Blood Type {user?.bloodGroup || 'O-'}
                </span>
              </div>
            </div>

            <div className="mt-5">
              <BloodButton type="submit" size="md" fullWidth loading={loading}>
                Confirm Donation Appointment
              </BloodButton>
            </div>
          </div>

          <div className="rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Scheduled Appointments
            </h3>
            {appointments.length === 0 ? (
              <p className="mt-2 text-xs text-slate-500">
                No upcoming appointments scheduled yet.
              </p>
            ) : (
              <div className="mt-2.5 max-h-40 space-y-2 overflow-y-auto">
                {appointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-xl border border-red-100 bg-[#FEF2F2]/60 p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-[#991B1B]">{appt.centerName}</span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-800">
                        {appt.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-slate-600">
                      {appt.appointmentDate} · {appt.timeSlot} · {appt.donationType}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>
    </PortalShell>
  );
};
