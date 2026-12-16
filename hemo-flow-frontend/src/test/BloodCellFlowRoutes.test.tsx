import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { AppRoutes } from '../App';
import { setStoredAuthUser } from '../services/api';
import type { AuthUser } from '../types/hemoflow';

vi.mock('react-leaflet', () => ({
  MapContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="mock-leaflet-map">{children}</div>
  ),
  TileLayer: () => null,
  CircleMarker: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Polyline: () => null,
  Popup: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  Tooltip: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('recharts', () => {
  const Box = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    ResponsiveContainer: Box,
    AreaChart: Box,
    Area: () => null,
    BarChart: Box,
    Bar: () => null,
    LineChart: Box,
    Line: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    ReferenceLine: () => null,
    Cell: () => null,
  };
});

vi.mock('../services/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../services/api')>();
  return {
    ...actual,
    healthApi: {
      getStatus: vi.fn().mockResolvedValue({
        service: 'HEMO-FLOW',
        status: 'CONNECTED',
        port: 8080,
        databaseStatus: 'RUNNING',
        databasePort: 5412,
        databaseName: 'hemoflow_db',
      }),
    },
    donorApi: {
      getProfile: vi.fn().mockResolvedValue({
        id: 2,
        donorCode: 'HF-DNR-0002',
        fullName: 'Vishal',
        email: 'vishal@hemoflow.org',
        bloodGroup: 'O-',
        hemoglobinLevel: 14.6,
        bloodPressure: '118/76 mmHg',
        pulseBpm: 72,
        activeStatus: 'ACTIVE',
        totalDonations: 4,
      }),
      getHistory: vi.fn().mockResolvedValue({
        donorId: 2,
        totalDonations: 4,
        totalVolumeMl: 1800,
        totalLiters: 1.8,
        milestoneTier: 'Silver Pulse',
        nextMilestoneLiters: 2.0,
        donations: [],
      }),
      getEligibility: vi.fn().mockResolvedValue({
        donorId: 2,
        eligible: false,
        waitingPeriodDays: 90,
        daysElapsed: 76,
        daysRemaining: 14,
        lastDonationDate: '2026-09-30',
        nextEligibleDate: '2026-12-29',
        latestHemoglobin: 14.6,
        checklist: ['Item 1'],
      }),
      getAppointments: vi.fn().mockResolvedValue([]),
      scheduleAppointment: vi.fn(),
      getCrossMatch: vi.fn().mockResolvedValue({
        bloodGroups: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        matrix: { 'O-': { 'A+': true } },
        recentApprovals: [],
      }),
    },
    doctorApi: {
      getInventory: vi.fn().mockResolvedValue({
        items: [
          {
            bloodGroup: 'O-',
            unitsMl: 2500,
            status: 'STABLE',
            critical: false,
            storageTempC: 3.4,
            expiryDaysLeft: 11,
          },
        ],
        totalVolumeMl: 2500,
        criticalCount: 0,
        criticalThresholdMl: 1800,
      }),
      getDonors: vi.fn().mockResolvedValue([]),
      getDispatchLogs: vi.fn().mockResolvedValue([]),
      createDispatch: vi.fn(),
      getTelemetry: vi.fn().mockResolvedValue({
        chambers: [],
        alarms: [],
        hourlySeries: [],
      }),
      getCrossMatch: vi.fn().mockResolvedValue({
        bloodGroups: ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'],
        matrix: { 'O-': { 'A+': true } },
        recentApprovals: [],
      }),
    },
  };
});

const DONOR_USER: AuthUser = {
  id: 2,
  fullName: 'Vishal',
  email: 'vishal@hemoflow.org',
  role: 'DONOR',
  bloodGroup: 'O-',
  token: 'test-donor-token',
};

const DOCTOR_USER: AuthUser = {
  id: 1,
  fullName: 'DR MALLA PRAMOD',
  email: 'malla.pramod@hemoflow.org',
  role: 'DOCTOR',
  bloodGroup: 'AB+',
  token: 'test-doctor-token',
};

describe('Route-based BloodCellFlow directions', () => {
  beforeEach(() => {
    setStoredAuthUser(null);
  });

  it.each([
    ['/', 'left', 'dense'],
    ['/donor/login', 'left', 'dense'],
    ['/doctor/login', 'left', 'dense'],
    ['/donor/logout', 'left', 'dense'],
    ['/doctor/logout', 'left', 'dense'],
  ])('renders dense leftward flow on %s', async (route, expectedDir, expectedDensity) => {
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    const flow = screen.getByTestId('blood-cell-flow');
    expect(flow).toHaveAttribute('data-direction', expectedDir);
    expect(flow).toHaveAttribute('data-density', expectedDensity);
    await waitFor(() =>
      expect(screen.getByTestId('status-clinical-os')).toHaveTextContent(
        'CLINICAL OS READY'
      )
    );
    if (route === '/') {
      expect(screen.getByText('Welcome back, Vishal')).toBeInTheDocument();
    }
  });

  it.each([
    ['/donor/profile', 'right'],
    ['/donor/history', 'up'],
    ['/donor/eligibility', 'down'],
    ['/donor/centers', 'diagonal-down-right'],
    ['/donor/schedule', 'diagonal-up-right'],
    ['/donor/cross-match', 'diagonal-up-left'],
  ])('renders distinct flow direction %s on donor route %s', async (route, expectedDir) => {
    setStoredAuthUser(DONOR_USER);
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByTestId('blood-cell-flow')).toHaveAttribute(
      'data-direction',
      expectedDir
    );
    await waitFor(() =>
      expect(screen.getByTestId('status-clinical-os')).toHaveTextContent(
        'CLINICAL OS READY'
      )
    );
    if (route === '/') {
      expect(screen.getByText('Welcome back, Vishal')).toBeInTheDocument();
    }
  });

  it.each([
    ['/doctor/overview', 'right'],
    ['/doctor/inventory', 'up'],
    ['/doctor/donors', 'down'],
    ['/doctor/dispatch', 'diagonal-down-right'],
    ['/doctor/lab', 'diagonal-up-right'],
    ['/doctor/storage', 'diagonal-up-left'],
    ['/doctor/cross-match', 'spiral'],
  ])('renders distinct flow direction %s on doctor route %s', async (route, expectedDir) => {
    setStoredAuthUser(DOCTOR_USER);
    render(
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>
          <AppRoutes />
        </MemoryRouter>
      </AuthProvider>
    );

    expect(screen.getByTestId('blood-cell-flow')).toHaveAttribute(
      'data-direction',
      expectedDir
    );
    await waitFor(() =>
      expect(screen.getByTestId('status-clinical-os')).toHaveTextContent(
        'CLINICAL OS READY'
      )
    );
    if (route === '/') {
      expect(screen.getByText('Welcome back, Vishal')).toBeInTheDocument();
    }
  });
});
