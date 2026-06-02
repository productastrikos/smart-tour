import { PathLayer } from '@deck.gl/layers';
import type { Layer } from '@deck.gl/core';
import { ROAD_SEGMENTS } from './sharedData';

type RoadSeg = typeof ROAD_SEGMENTS[0];

/**
 * Returns two PathLayers (glow + core) representing the Costa Rica road network.
 * Used by all pages to give the map a geographic identity baseline.
 *
 * @param prefix   - unique layer-id prefix (e.g. 'ov', 'dt', 'sus')
 * @param color    - RGB theme color for the road glow
 * @param glowAlpha - outer glow transparency (typically 12–30)
 * @param coreAlpha - inner road line transparency (typically 55–100)
 */
export function roadNetworkLayers(
  prefix: string,
  color: [number, number, number],
  glowAlpha = 20,
  coreAlpha = 80,
): Layer[] {
  return [
    new PathLayer({
      id: `${prefix}-road-glow`,
      data: ROAD_SEGMENTS,
      getPath: (d: RoadSeg) => d.path,
      getColor: [...color, glowAlpha] as [number, number, number, number],
      getWidth: 10,
      widthUnits: 'pixels',
    }),
    new PathLayer({
      id: `${prefix}-road-core`,
      data: ROAD_SEGMENTS,
      getPath: (d: RoadSeg) => d.path,
      getColor: [...color, coreAlpha] as [number, number, number, number],
      getWidth: 1.8,
      widthUnits: 'pixels',
    }),
  ];
}
