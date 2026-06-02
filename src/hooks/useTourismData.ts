import { useState, useEffect } from 'react';
import { tourismService } from '../services/tourismService';

export function useKPIs() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getKPIs>> | null>(null);
  useEffect(() => { tourismService.getKPIs().then(setData); }, []);
  return data;
}

export function useVisitors() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getVisitors>> | null>(null);
  useEffect(() => { tourismService.getVisitors().then(setData); }, []);
  return data;
}

export function useAlerts() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getAlerts>> | null>(null);
  useEffect(() => { tourismService.getAlerts().then(setData); }, []);
  return data;
}

export function useAttractions() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getAttractions>> | null>(null);
  useEffect(() => { tourismService.getAttractions().then(setData); }, []);
  return data;
}

export function useSustainability() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getSustainability>> | null>(null);
  useEffect(() => { tourismService.getSustainability().then(setData); }, []);
  return data;
}

export function useMobility() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getMobility>> | null>(null);
  useEffect(() => { tourismService.getMobility().then(setData); }, []);
  return data;
}

export function useForecast() {
  const [data, setData] = useState<Awaited<ReturnType<typeof tourismService.getForecast>> | null>(null);
  useEffect(() => { tourismService.getForecast().then(setData); }, []);
  return data;
}
