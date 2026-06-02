import { create } from 'zustand';
import type { Severity } from '../types';

interface AlertStore {
  severityFilter: Severity | 'all';
  setSeverityFilter: (f: Severity | 'all') => void;
}

export const useAlertStore = create<AlertStore>((set) => ({
  severityFilter: 'all',
  setSeverityFilter: (severityFilter) => set({ severityFilter }),
}));
