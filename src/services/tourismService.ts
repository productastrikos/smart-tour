import kpisData from '../data/kpis.json';
import touristsData from '../data/tourists.json';
import alertsData from '../data/alerts.json';
import attractionsData from '../data/attractions.json';
import sustainabilityData from '../data/sustainability.json';
import mobilityData from '../data/mobility.json';
import forecastData from '../data/forecast.json';

export const tourismService = {
  getKPIs: async () => kpisData,
  getVisitors: async () => touristsData,
  getAlerts: async () => alertsData.alerts,
  getAttractions: async () => attractionsData.attractions,
  getSustainability: async () => sustainabilityData,
  getMobility: async () => mobilityData,
  getForecast: async () => forecastData,
};
