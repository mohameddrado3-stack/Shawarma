import { arrowBodySegments, arrowHeadPoints, pointInPolygon, pointToSegmentDistance } from './geometry';
import type { ArrowEntity } from './types';

const HIT_RADIUS = 6.5;

/** Returns the closest active arrow beneath a point in SVG viewBox coordinates. */
export function findArrowAtPoint(arrows: ArrowEntity[], point: { x: number; y: number }): number | null {
  let nearestId: number | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;
  for (const arrow of arrows) {
    const head = arrowHeadPoints(arrow);
    let distance = pointInPolygon(point, head) ? 0 : Number.POSITIVE_INFINITY;
    if (distance !== 0) {
      for (const segment of arrowBodySegments(arrow)) {
        distance = Math.min(distance, pointToSegmentDistance(point, segment));
        if (distance === 0) break;
      }
    }
    if (distance <= Math.max(HIT_RADIUS, arrow.width * 2) && distance < nearestDistance) {
      nearestDistance = distance;
      nearestId = arrow.id;
    }
  }
  return nearestId;
}
