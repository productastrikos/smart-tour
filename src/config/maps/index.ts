export type { PageMode, PageMapConfig, LayerContext, TourismParticle, MobilityParticle } from './types';
export { TOURISM_ROUTES, ROAD_SEGMENTS, MOBILITY_ROUTES } from './sharedData';

export { OVERVIEW_CONFIG,      buildOverviewLayers     } from './overviewMap';
export { DIGITAL_TWIN_CONFIG,  buildDigitalTwinLayers  } from './digitalTwinMap';
export { MOBILITY_CONFIG,      buildMobilityLayers     } from './mobilityMap';
export { SUSTAINABILITY_CONFIG,buildSustainabilityLayers} from './sustainabilityMap';
export { INCIDENTS_CONFIG,     buildIncidentsLayers    } from './incidentsMap';
export { ANALYTICS_CONFIG,     buildAnalyticsLayers    } from './analyticsMap';
export { EVENTS_CONFIG,        buildEventsLayers       } from './eventsMap';
export { CCTV_CONFIG,          buildCCTVLayers         } from './cctvMap';

import { OVERVIEW_CONFIG, buildOverviewLayers } from './overviewMap';
import { DIGITAL_TWIN_CONFIG, buildDigitalTwinLayers } from './digitalTwinMap';
import { MOBILITY_CONFIG, buildMobilityLayers } from './mobilityMap';
import { SUSTAINABILITY_CONFIG, buildSustainabilityLayers } from './sustainabilityMap';
import { INCIDENTS_CONFIG, buildIncidentsLayers } from './incidentsMap';
import { ANALYTICS_CONFIG, buildAnalyticsLayers } from './analyticsMap';
import { EVENTS_CONFIG, buildEventsLayers } from './eventsMap';
import { CCTV_CONFIG, buildCCTVLayers } from './cctvMap';
import type { PageMode, PageMapConfig, LayerBuilder } from './types';

export const PAGE_CONFIGS: Record<PageMode, PageMapConfig> = {
  overview:       OVERVIEW_CONFIG,
  digitalTwin:    DIGITAL_TWIN_CONFIG,
  mobility:       MOBILITY_CONFIG,
  sustainability: SUSTAINABILITY_CONFIG,
  incidents:      INCIDENTS_CONFIG,
  analytics:      ANALYTICS_CONFIG,
  events:         EVENTS_CONFIG,
  cctv:           CCTV_CONFIG,
};

export const PAGE_BUILDERS: Record<PageMode, LayerBuilder> = {
  overview:       buildOverviewLayers,
  digitalTwin:    buildDigitalTwinLayers,
  mobility:       buildMobilityLayers,
  sustainability: buildSustainabilityLayers,
  incidents:      buildIncidentsLayers,
  analytics:      buildAnalyticsLayers,
  events:         buildEventsLayers,
  cctv:           buildCCTVLayers,
};
