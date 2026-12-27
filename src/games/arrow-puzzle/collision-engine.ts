import type { Point2D } from '../../shared/math/geometry';
import {
  arrowBodySegments,
  arrowHeadPoints,
  getArrowExitTranslation,
  sweptPolygonHitsPolygon,
  sweptPolygonHitsSegment,
  sweptSegmentHitsPolygon,
  sweptSegmentHitsSegment
} from './geometry';
import type { ArrowEntity, ArrowExitDecision, ArrowPuzzleLevel } from './types';

export function getArrowExitDecision(
  arrow: ArrowEntity,
  otherArrows: ArrowEntity[],
  boardWidth: number,
  boardHeight: number
): ArrowExitDecision {
  const translation = getArrowExitTranslation(arrow, boardWidth, boardHeight);
  const movingSegments = arrowBodySegments(arrow);
  const movingHead = arrowHeadPoints(arrow);
  const blockingArrowIds: number[] = [];

  for (const other of otherArrows) {
    if (other.id === arrow.id) continue;
    const clearance = (arrow.width + other.width) / 2;
    const stationarySegments = arrowBodySegments(other);
    const stationaryHead = arrowHeadPoints(other);

    const shaftOrHeadEdgeCollision = movingSegments.some(moving =>
      stationarySegments.some(stationary =>
        sweptSegmentHitsSegment(moving, translation, stationary, clearance)
      ) ||
      sweptSegmentHitsPolygon(moving, translation, stationaryHead, clearance)
    );

    const movingHeadInteriorCollision =
      stationarySegments.some(stationary =>
        sweptPolygonHitsSegment(movingHead, translation, stationary, clearance)
      ) ||
      sweptPolygonHitsPolygon(movingHead, translation, stationaryHead, clearance);

    if (shaftOrHeadEdgeCollision || movingHeadInteriorCollision) {
      blockingArrowIds.push(other.id);
    }
  }

  return { canExit: blockingArrowIds.length === 0, blockingArrowIds };
}

export function getAvailableArrowIds(level: ArrowPuzzleLevel, removedArrowIds: Iterable<number>): number[] {
  const removed = new Set(removedArrowIds);
  const remaining = level.arrows.filter(arrow => !removed.has(arrow.id));
  return remaining
    .filter(arrow => getArrowExitDecision(arrow, remaining, level.boardWidth, level.boardHeight).canExit)
    .map(arrow => arrow.id)
    .sort((a, b) => a - b);
}

export function getArrowBlockers(level: ArrowPuzzleLevel, arrowId: number, removedArrowIds: Iterable<number>): number[] {
  const removed = new Set(removedArrowIds);
  const arrow = level.arrows.find(item => item.id === arrowId);
  if (!arrow || removed.has(arrowId)) return [];
  const remaining = level.arrows.filter(item => !removed.has(item.id));
  return getArrowExitDecision(arrow, remaining, level.boardWidth, level.boardHeight).blockingArrowIds;
}

export function isArrowAvailable(level: ArrowPuzzleLevel, arrowId: number, removedArrowIds: Iterable<number>): boolean {
  const removed = new Set(removedArrowIds);
  return !removed.has(arrowId) && getArrowBlockers(level, arrowId, removed).length === 0;
}

export function translatePath(points: Point2D[], delta: Point2D): Point2D[] {
  return points.map(point => ({ x: point.x + delta.x, y: point.y + delta.y }));
}
