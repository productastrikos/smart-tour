export interface KPIData {
  visitorsToday: number;
  activeVisitors: number;
  revenue: number;
  hotelOccupancy: number;
  sustainabilityScore: number;
  safetyIndex: number;
  incidents: number;
  forecastVisitors: number;
  trend: Record<string, number>;
}

export interface Alert {
  id: string;
  type: 'flood' | 'crowding' | 'road_closure' | 'wildlife' | 'rain' | 'accident';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  location: string;
  lat: number;
  lng: number;
  timestamp: string;
  status: 'active' | 'monitoring' | 'resolved';
  owner: string;
  eta: string | null;
}

export interface Attraction {
  id: string;
  name: string;
  type: string;
  lat: number;
  lng: number;
  currentVisitors: number;
  maxCapacity: number;
  utilization: number;
  rating: number;
  region: string;
}

export interface OriginCountry {
  country: string;
  visitors: number;
  percentage: number;
}

export interface VisitorPersona {
  type: string;
  count: number;
  percentage: number;
}

export interface StayDuration {
  days: string;
  count: number;
}

export interface VisitorTrend {
  month: string;
  visitors: number;
}

export interface Route {
  id: string;
  from: string;
  fromLat: number;
  fromLng: number;
  to: string;
  toLat: number;
  toLng: number;
  travelers: number;
  duration: number;
  mode: string;
}

export type MapLayer =
  | 'touristDensity'
  | 'touristFlow'
  | 'hotels'
  | 'attractions'
  | 'protectedAreas'
  | 'transportation'
  | 'alerts'
  | 'weather'
  | 'carbonFootprint'
  | 'revenueHeatmap';

export type BaseMap = 'street' | 'satellite' | 'terrain' | 'dark' | 'light';

export type NavPage = 'overview' | 'mobility' | 'events' | 'cctv' | 'incidents' | 'analytics';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface TourismEvent {
  id: string;
  name: string;
  type: 'festival' | 'concert' | 'sports' | 'cruise' | 'conference' | 'parade' | 'marathon' | 'holiday';
  location: string;
  lat: number;
  lng: number;
  date: string;
  startTime: string;
  endTime: string;
  expectedVisitors: number;
  impact: 'high' | 'medium' | 'low';
  status: 'active' | 'upcoming' | 'ended';
  affectedRoads: string[];
  crowdRadius: number;
  trafficRadius: number;
  currentTravelMin: number;
  expectedTravelMin: number;
  parkingCurrentPct: number;
  parkingExpectedPct: number;
  transitNormal: number;
  transitExpected: number;
  aiActions: string[];
}

export interface CCTVCamera {
  id: string;
  name: string;
  location: string;
  lat: number;
  lng: number;
  type: 'traffic' | 'tourism' | 'airport' | 'beach' | 'safety';
  status: 'online' | 'warning' | 'offline';
  lastUpdate: string;
  peopleCount: number;
  vehicleCount: number;
  embedUrl?: string;
}

export interface BusRoute {
  id: string;
  name: string;
  from: string;
  to: string;
  color: string;
  type: 'urban' | 'regional' | 'shuttle' | 'airport';
  frequency: number;
  occupancy: number;
  status: 'normal' | 'busy' | 'surge' | 'disrupted';
  stops: { name: string; lat: number; lng: number }[];
}

export interface CrowdSensor {
  id: string;
  location: string;
  lat: number;
  lng: number;
  count: number;
  capacity: number;
  trend: 'up' | 'stable' | 'down';
}

export interface WeatherAlert {
  id: string;
  type: 'rain' | 'storm' | 'wind' | 'heat' | 'flood_risk';
  severity: 'warning' | 'watch' | 'advisory';
  region: string;
  lat: number;
  lng: number;
  message: string;
  validUntil: string;
  affectedArea: number;
}
