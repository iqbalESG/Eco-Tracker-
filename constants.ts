
import { DataCategory, Department, EmissionScope } from './types';

export const CATEGORY_CONFIG = {
  [DataCategory.ELECTRICITY]: {
    label: 'Electricity',
    icon: 'Zap',
    scope: EmissionScope.SCOPE_2,
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-200'
  },
  [DataCategory.FUEL]: {
    label: 'Fuel / Diesel',
    icon: 'Fuel',
    scope: EmissionScope.SCOPE_1,
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200'
  },
  [DataCategory.WASTE]: {
    label: 'Waste Disposal',
    icon: 'Trash2',
    scope: EmissionScope.SCOPE_3_DOWN,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50',
    borderColor: 'border-emerald-200'
  },
  [DataCategory.LOGISTICS]: {
    label: 'Logistics',
    icon: 'Truck',
    scope: EmissionScope.SCOPE_3_UP,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50',
    borderColor: 'border-indigo-200'
  }
};

export const DEPARTMENTS = Object.values(Department);

export const SCHEDULE_WASTE_CODES = [
  'SW 101', 'SW 102', 'SW 204', 'SW 305', 'SW 408', 'SW 409', 'Other'
];

export const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];
