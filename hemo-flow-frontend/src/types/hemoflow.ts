export type UserRole = 'DONOR' | 'DOCTOR';

export type BloodGroup = 'O-' | 'O+' | 'A-' | 'A+' | 'B-' | 'B+' | 'AB-' | 'AB+';

export type BloodCellDirection =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'diagonal-down-right'
  | 'diagonal-up-right'
  | 'diagonal-up-left'
  | 'spiral';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: UserRole;
  bloodGroup: BloodGroup;
  token: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  expectedRole?: UserRole;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
  bloodGroup: BloodGroup;
}

export interface HealthStatus {
  service: string;
  status: string;
  port: number;
  databaseStatus: string;
  databasePort: number;
  databaseName: string;
}

export interface DonorProfile {
  id: number;
  donorCode: string;
  fullName: string;
  email: string;
  bloodGroup: BloodGroup;
  hemoglobinLevel: number;
  bloodPressure: string;
  pulseBpm: number;
  activeStatus: string;
  totalDonations: number;
}

export interface DonationRecord {
  id: number;
  donationDate: string;
  location: string;
  volumeMl: number;
  hemoglobinLevel: number;
  status: string;
}

export interface DonorHistory {
  donorId: number;
  totalDonations: number;
  totalVolumeMl: number;
  totalLiters: number;
  milestoneTier: string;
  nextMilestoneLiters: number;
  donations: DonationRecord[];
}

export interface EligibilityStatus {
  donorId: number;
  eligible: boolean;
  waitingPeriodDays: number;
  daysElapsed: number;
  daysRemaining: number;
  lastDonationDate: string | null;
  nextEligibleDate: string;
  latestHemoglobin: number;
  checklist: string[];
}

export interface ScheduleAppointmentPayload {
  centerName: string;
  appointmentDate: string;
  timeSlot: string;
  donationType: string;
}

export interface AppointmentItem {
  id: number;
  donorId: number;
  centerName: string;
  appointmentDate: string;
  timeSlot: string;
  donationType: string;
  status: string;
}

export interface BloodInventoryItem {
  bloodGroup: BloodGroup;
  unitsMl: number;
  status: 'CRITICAL' | 'STABLE';
  critical: boolean;
  storageTempC: number;
  expiryDaysLeft: number;
}

export interface InventorySummary {
  items: BloodInventoryItem[];
  totalVolumeMl: number;
  criticalCount: number;
  criticalThresholdMl: number;
}

export interface DonorRegistryItem {
  id: number;
  donorCode: string;
  fullName: string;
  email: string;
  bloodGroup: BloodGroup;
  totalDonations: number;
  lastDonationDate: string | null;
  eligibleNow: boolean;
  daysUntilEligible: number;
  status: 'ELIGIBLE' | 'RECOVERY';
}

export interface DispatchLogItem {
  id: number;
  hospitalName: string;
  bloodGroup: BloodGroup;
  unitsMl: number;
  etaMinutes: number;
  status: string;
  dispatchedAt: string;
}

export interface CreateDispatchPayload {
  hospitalName: string;
  bloodGroup: BloodGroup;
  unitsMl: number;
  etaMinutes: number;
}

export interface StorageChamber {
  chamberId: string;
  name: string;
  temperatureC: number;
  targetMinC: number;
  targetMaxC: number;
  humidityPercent: number;
  status: string;
  storedComponent: string;
}

export interface ShelfAlarm {
  alarmId: string;
  shelfCode: string;
  severity: 'CRITICAL' | 'NOMINAL';
  message: string;
  timestamp: string;
}

export interface TelemetrySeriesPoint {
  time: string;
  primaryVaultC: number;
  plasmaBankC: number;
  humidityPercent: number;
}

export interface TelemetryData {
  chambers: StorageChamber[];
  alarms: ShelfAlarm[];
  hourlySeries: TelemetrySeriesPoint[];
}

export interface SerologyApproval {
  sampleId: string;
  donorBloodGroup: BloodGroup;
  recipientBloodGroup: BloodGroup;
  compatible: boolean;
  antibodyScreen: string;
  verifiedBy: string;
  status: 'APPROVED' | 'REJECTED';
}

export interface CrossMatchMatrix {
  bloodGroups: BloodGroup[];
  matrix: Record<string, Record<string, boolean>>;
  recentApprovals: SerologyApproval[];
}

export interface DonationCenter {
  id: string;
  name: string;
  address: string;
  distanceKm: number;
  hours: string;
  waitMinutes: number;
  availableSlots: number;
  lat: number;
  lng: number;
}

export interface ApiLogEntry {
  id: string;
  method: string;
  endpoint: string;
  status: number;
  durationMs: number;
  timestamp: string;
}
