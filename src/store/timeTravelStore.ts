import { create } from 'zustand';

const YEARS = [2024, 2025, 2026, 2027, 2028];

interface TimeTravelStore {
  years: number[];
  selectedYear: number;
  setYear: (y: number) => void;
}

export const useTimeTravelStore = create<TimeTravelStore>((set) => ({
  years: YEARS,
  selectedYear: 2026,
  setYear: (selectedYear) => set({ selectedYear }),
}));
