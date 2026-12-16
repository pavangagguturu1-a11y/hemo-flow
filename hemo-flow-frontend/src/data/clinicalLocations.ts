import type { DonationCenter } from '../types/hemoflow';

export const DONATION_CENTERS: DonationCenter[] = [
  {
    id: 'ctr-01',
    name: 'Chennai Central Hematology Hub',
    address: '14 Anna Salai, Thousand Lights, Chennai, Tamil Nadu, India',
    distanceKm: 1.4,
    hours: '07:00 AM - 08:00 PM',
    waitMinutes: 8,
    availableSlots: 12,
    lat: 13.0604,
    lng: 80.2496,
  },
  {
    id: 'ctr-02',
    name: 'Adyar Blood & Apheresis Pavilion',
    address: '88 Sardar Patel Road, Adyar, Chennai, Tamil Nadu, India',
    distanceKm: 3.1,
    hours: '08:00 AM - 07:00 PM',
    waitMinutes: 14,
    availableSlots: 7,
    lat: 13.0067,
    lng: 80.2572,
  },
  {
    id: 'ctr-03',
    name: 'Kilpauk Clinical Collection Suite',
    address: '45 Poonamallee High Road, Kilpauk, Chennai, Tamil Nadu, India',
    distanceKm: 4.8,
    hours: '08:30 AM - 06:30 PM',
    waitMinutes: 5,
    availableSlots: 15,
    lat: 13.0796,
    lng: 80.2423,
  },
  {
    id: 'ctr-04',
    name: 'T. Nagar Apheresis Institute',
    address: '210 Venkatanarayana Road, T. Nagar, Chennai, Tamil Nadu, India',
    distanceKm: 6.2,
    hours: '09:00 AM - 09:00 PM',
    waitMinutes: 11,
    availableSlots: 9,
    lat: 13.0382,
    lng: 80.2337,
  },
];

export interface HospitalNode {
  id: string;
  name: string;
  lat: number;
  lng: number;
  traumaLevel: string;
}

export const BLOOD_BANK_HUB: HospitalNode = {
  id: 'hub-main',
  name: 'HEMO-FLOW Chennai Central Vault Hub',
  lat: 13.0569,
  lng: 80.2425,
  traumaLevel: 'Central Cryo-Vault · Chennai, India',
};

export const PARTNER_HOSPITALS: HospitalNode[] = [
  {
    id: 'hosp-01',
    name: 'Rajiv Gandhi Government General Hospital',
    lat: 13.0815,
    lng: 80.2758,
    traumaLevel: 'Level I Trauma · Chennai, India',
  },
  {
    id: 'hosp-02',
    name: 'Adyar Specialty Trauma Unit',
    lat: 13.0067,
    lng: 80.2572,
    traumaLevel: 'Level I Surgical · Chennai, India',
  },
  {
    id: 'hosp-03',
    name: 'T. Nagar Cardiac & Hematology',
    lat: 13.0382,
    lng: 80.2337,
    traumaLevel: 'Tertiary Hematology · Chennai, India',
  },
  {
    id: 'hosp-04',
    name: 'Kilpauk Emergency Wing',
    lat: 13.0796,
    lng: 80.2423,
    traumaLevel: 'Level II ER · Chennai, India',
  },
];

export const ALL_BLOOD_GROUPS = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'] as const;
