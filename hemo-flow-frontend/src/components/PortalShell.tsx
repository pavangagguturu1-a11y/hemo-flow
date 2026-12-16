import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarPlus,
  Clock,
  Droplets,
  FlaskConical,
  Grid2x2,
  History,
  LayoutDashboard,
  MapPin,
  Power,
  ThermometerSnowflake,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react';
import type { BloodCellDirection } from '../types/hemoflow';
import { BloodCellFlow } from './BloodCellFlow';
import { TopStatusBar } from './TopStatusBar';
import { BloodButton } from './BloodButton';
import { useAuth } from '../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const DONOR_NAV: NavItem[] = [
  { to: '/donor/profile', label: 'Donor Profile', icon: <UserCheck className="h-4 w-4" /> },
  { to: '/donor/history', label: 'Donation History', icon: <History className="h-4 w-4" /> },
  { to: '/donor/eligibility', label: 'Eligibility Countdown', icon: <Clock className="h-4 w-4" /> },
  { to: '/donor/centers', label: 'Donation Centers', icon: <MapPin className="h-4 w-4" /> },
  { to: '/donor/schedule', label: 'Schedule Donation', icon: <CalendarPlus className="h-4 w-4" /> },
  { to: '/donor/cross-match', label: 'Compatibility Matrix', icon: <Grid2x2 className="h-4 w-4" /> },
];

const DOCTOR_NAV: NavItem[] = [
  { to: '/doctor/overview', label: 'Command Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
  { to: '/doctor/inventory', label: 'Blood Inventory', icon: <Droplets className="h-4 w-4" /> },
  { to: '/doctor/donors', label: 'Donor Registry', icon: <Users className="h-4 w-4" /> },
  { to: '/doctor/dispatch', label: 'Live Dispatch', icon: <Truck className="h-4 w-4" /> },
  { to: '/doctor/lab', label: 'Hematology Lab', icon: <FlaskConical className="h-4 w-4" /> },
  { to: '/doctor/storage', label: 'Cold Storage', icon: <ThermometerSnowflake className="h-4 w-4" /> },
  { to: '/doctor/cross-match', label: 'Cross-Match Matrix', icon: <Grid2x2 className="h-4 w-4" /> },
];

interface PortalShellProps {
  portal: 'DONOR' | 'DOCTOR';
  title: string;
  subtitle: string;
  direction: BloodCellDirection;
  children: React.ReactNode;
}

export const PortalShell: React.FC<PortalShellProps> = ({
  portal,
  title,
  subtitle,
  direction,
  children,
}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const navItems = portal === 'DONOR' ? DONOR_NAV : DOCTOR_NAV;
  const logoutPath = portal === 'DONOR' ? '/donor/logout' : '/doctor/logout';
  const displayName =
    user?.fullName || (portal === 'DONOR' ? 'Vishal' : 'DR MALLA PRAMOD');

  return (
    <div className="relative min-h-screen bg-[#FAFAFA] text-slate-900">
      <BloodCellFlow direction={direction} density="normal" />
      <TopStatusBar />

      {/* Centered floating clinical panel with outer blood cell streams */}
      <div className="relative z-10 mx-auto max-w-[1220px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-red-200/80 bg-white/95 shadow-[0_24px_64px_-16px_rgba(153,27,27,0.22)] backdrop-blur-md">
          {/* Compact Horizontal Top Header inside the card */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-red-100 bg-gradient-to-r from-[#FEF2F2]/90 via-white to-[#FEF2F2]/70 px-5 py-3.5 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#991B1B] to-[#DC2626] text-white shadow-sm">
                <Droplets className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                    {title}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-white px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#991B1B]">
                    <Activity className="h-3 w-3 text-[#DC2626]" />
                    <span>
                      {portal === 'DONOR' ? 'CHAMBER 01' : 'CHAMBER 02'} · FLOW: {direction.toUpperCase()}
                    </span>
                  </span>
                </div>
                <p className="truncate text-xs text-slate-500">{subtitle}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-xl border border-red-100 bg-white px-3 py-1.5 text-xs shadow-sm">
                <span className="font-extrabold text-slate-900">{displayName}</span>
                <span className="text-slate-300">|</span>
                <span className="font-bold text-[#991B1B]">
                  {user?.bloodGroup || (portal === 'DONOR' ? 'O-' : 'AB+')}
                </span>
              </div>

              <BloodButton
                variant="outline"
                size="sm"
                onClick={() => navigate(logoutPath)}
              >
                <Power className="h-3.5 w-3.5" />
                <span>Secure Logout</span>
              </BloodButton>
            </div>
          </div>

          {/* 2-Column Body: Left Sidebar beside Blood Groups & Content */}
          <div className="flex flex-col lg:flex-row">
            <aside className="w-full shrink-0 border-b border-red-100 bg-[#FEF2F2]/45 p-3.5 lg:w-60 lg:border-b-0 lg:border-r lg:p-4">
              <p className="mb-2.5 hidden px-2 text-[10px] font-extrabold uppercase tracking-widest text-[#991B1B] lg:block">
                {portal === 'DONOR' ? 'Donor Navigation' : 'Clinical Modules'}
              </p>
              <nav
                aria-label={`${portal} Navigation`}
                className="flex flex-row gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
              >
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      [
                        'flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626]',
                        isActive
                          ? 'bg-gradient-to-r from-[#991B1B] to-[#DC2626] text-white shadow-[0_6px_16px_rgba(153,27,27,0.32)]'
                          : 'bg-white/90 text-slate-700 border border-red-100/80 hover:border-[#DC2626] hover:bg-white hover:text-[#991B1B]',
                      ].join(' ')
                    }
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </nav>
            </aside>

            <main className="min-w-0 flex-1 space-y-6 p-5 sm:p-6">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
};
