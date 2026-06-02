import { create } from 'zustand';
import type { MapLayer, BaseMap } from '../types';

interface MapStore {
  baseMap: BaseMap;
  activeLayers: MapLayer[];
  isFullscreen: boolean;
  setBaseMap: (map: BaseMap) => void;
  toggleLayer: (layer: MapLayer) => void;
  setFullscreen: (v: boolean) => void;
}

export const useMapStore = create<MapStore>((set) => ({
  baseMap: 'dark',
  activeLayers: ['touristDensity', 'attractions', 'alerts'],
  isFullscreen: false,
  setBaseMap: (baseMap) => set({ baseMap }),
  toggleLayer: (layer) =>
    set((s) => ({
      activeLayers: s.activeLayers.includes(layer)
        ? s.activeLayers.filter((l) => l !== layer)
        : [...s.activeLayers, layer],
    })),
  setFullscreen: (isFullscreen) => set({ isFullscreen }),
}));
