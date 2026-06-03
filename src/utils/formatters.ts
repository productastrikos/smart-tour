import { createElement } from 'react';
import {
  MdWater, MdPeople, MdConstruction,
  MdPets, MdUmbrella, MdCrisisAlert, MdWarning,
} from 'react-icons/md';

export const formatNumber  = (n: number) => new Intl.NumberFormat('en-US').format(n);
export const formatCurrency = (n: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const formatPercent = (n: number) => `${n.toFixed(1)}%`;

export const severityColor = (severity: string) => {
  const map: Record<string, string> = {
    critical: '#EF4444', high: '#F97316', medium: '#EAB308', low: '#22C55E',
  };
  return map[severity] ?? '#6B7280';
};

const ALERT_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  flood:        MdWater,
  crowding:     MdPeople,
  road_closure: MdConstruction,
  wildlife:     MdPets,
  rain:         MdUmbrella,
  accident:     MdCrisisAlert,
};

export const alertTypeIcon = (type: string, size = 16) =>
  createElement(ALERT_ICONS[type] ?? MdWarning, { size });
