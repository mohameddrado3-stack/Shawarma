import type { Point2D } from '../../shared/math/geometry';
import type { ArrowDirection, ArrowEntity } from './types';

export interface Segment2D { a: Point2D; b: Point2D; }

const EPSILON = 1e-7;
export const ARROW_HEAD_LENGTH = 6;
export const ARROW_HEAD_HALF_WIDTH = 3.4;

export function directionVector(direction: ArrowDirection): Point2D {
  switch (direction) {
    case 'up': return { x: 0, y: -1 };
    case 'right': return { x: 1, y: 0 };
    case 'down': return { x: 0, y: 1 };
    case 'left': return { x: -1, y: 0 };
  }
}

export function sampleArrowPath(points: Point2D[], stepsPerCurve = 10): Point2D[] {
  if (points.length < 2) return [...points];
  const steps = Math.max(2, Math.min(24, Math.trunc(stepsPerCurve)));
  if (points.length === 2) return [{ ...points[0]! }, { ...points[1]! }];
  const sampled: Point2D[] = [];
  for (let index = 0; index < points.length - 1; index++) {
    const p0 = points[Math.max(0, index - 1)]!;
    const p1 = points[index]!;
    const p2 = points[index + 1]!;
    const p3 = points[Math.min(points.length - 1, index + 2)]!;
    for (let step = index === 0 ? 0 : 1; step <= steps; step++) {
      const t = step / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      sampled.push({
        x: 0.5 * (2*p1.x + (-p0.x+p2.x)*t + (2*p0.x-5*p1.x+4*p2.x-p3.x)*t2 + (-p0.x+3*p1.x-3*p2.x+p3.x)*t3),
        y: 0.5 * (2*p1.y + (-p0.y+p2.y)*t + (2*p0.y-5*p1.y+4*p2.y-p3.y)*t2 + (-p0.y+3*p1.y-3*p2.y+p3.y)*t3)
      });
    }
  }
  return sampled;
}

export function arrowHeadPoints(arrow: ArrowEntity): [Point2D, Point2D, Point2D] {
  const tip = arrow.points[arrow.points.length - 1]!;
  const direction = directionVector(arrow.direction);
  const base = { x: tip.x - direction.x * ARROW_HEAD_LENGTH, y: tip.y - direction.y * ARROW_HEAD_LENGTH };
  const perpendicular = { x: -direction.y, y: direction.x };
  return [
    { ...tip },
    { x: base.x + perpendicular.x * ARROW_HEAD_HALF_WIDTH, y: base.y + perpendicular.y * ARROW_HEAD_HALF_WIDTH },
    { x: base.x - perpendicular.x * ARROW_HEAD_HALF_WIDTH, y: base.y - perpendicular.y * ARROW_HEAD_HALF_WIDTH }
  ];
}

export function arrowBodySegments(arrow: ArrowEntity): Segment2D[] {
  const sampled = sampleArrowPath(arrow.points);
  const segments: Segment2D[] = [];
  for (let index = 0; index < sampled.length - 1; index++) {
    segments.push({ a: sampled[index]!, b: sampled[index + 1]! });
  }
  const [tip, firstWing, secondWing] = arrowHeadPoints(arrow);
  segments.push({ a: tip, b: firstWing }, { a: firstWing, b: secondWing }, { a: secondWing, b: tip });
  return segments;
}

export function pointToSegmentDistance(point: Point2D, segment: Segment2D): number {
  const dx = segment.b.x - segment.a.x;
  const dy = segment.b.y - segment.a.y;
  const lengthSquared = dx*dx + dy*dy;
  if (lengthSquared <= EPSILON) return Math.hypot(point.x-segment.a.x, point.y-segment.a.y);
  const projection = Math.max(0, Math.min(1, ((point.x-segment.a.x)*dx + (point.y-segment.a.y)*dy) / lengthSquared));
  const closest = { x: segment.a.x + projection*dx, y: segment.a.y + projection*dy };
  return Math.hypot(point.x-closest.x, point.y-closest.y);
}

function cross(a: Point2D, b: Point2D, c: Point2D): number {
  return (b.x-a.x)*(c.y-a.y) - (b.y-a.y)*(c.x-a.x);
}
function onSegment(point: Point2D, segment: Segment2D): boolean {
  return Math.abs(cross(segment.a,segment.b,point)) <= EPSILON &&
    point.x >= Math.min(segment.a.x,segment.b.x)-EPSILON &&
    point.x <= Math.max(segment.a.x,segment.b.x)+EPSILON &&
    point.y >= Math.min(segment.a.y,segment.b.y)-EPSILON &&
    point.y <= Math.max(segment.a.y,segment.b.y)+EPSILON;
}
export function segmentsIntersect(first: Segment2D, second: Segment2D): boolean {
  const o1=cross(first.a,first.b,second.a), o2=cross(first.a,first.b,second.b);
  const o3=cross(second.a,second.b,first.a), o4=cross(second.a,second.b,first.b);
  if (((o1>EPSILON&&o2< -EPSILON)||(o1< -EPSILON&&o2>EPSILON)) &&
      ((o3>EPSILON&&o4< -EPSILON)||(o3< -EPSILON&&o4>EPSILON))) return true;
  return (Math.abs(o1)<=EPSILON&&onSegment(second.a,first)) ||
    (Math.abs(o2)<=EPSILON&&onSegment(second.b,first)) ||
    (Math.abs(o3)<=EPSILON&&onSegment(first.a,second)) ||
    (Math.abs(o4)<=EPSILON&&onSegment(first.b,second));
}
export function segmentToSegmentDistance(first: Segment2D, second: Segment2D): number {
  if (segmentsIntersect(first,second)) return 0;
  return Math.min(pointToSegmentDistance(first.a,second),pointToSegmentDistance(first.b,second),
    pointToSegmentDistance(second.a,first),pointToSegmentDistance(second.b,first));
}
export function pointInPolygon(point: Point2D, polygon: Point2D[]): boolean {
  if (polygon.length<3) return false;
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
    const current=polygon[i]!, previous=polygon[j]!;
    if(onSegment(point,{a:previous,b:current})) return true;
    const crosses=(current.y>point.y)!==(previous.y>point.y) &&
      point.x < ((previous.x-current.x)*(point.y-current.y))/(previous.y-current.y)+current.x;
    if(crosses) inside=!inside;
  }
  return inside;
}
export function segmentToPolygonDistance(segment: Segment2D, polygon: Point2D[]): number {
  if(polygon.length<3) return Number.POSITIVE_INFINITY;
  if(pointInPolygon(segment.a,polygon)||pointInPolygon(segment.b,polygon)) return 0;
  let minimum=Number.POSITIVE_INFINITY;
  for(let index=0;index<polygon.length;index++){
    const edge={a:polygon[index]!,b:polygon[(index+1)%polygon.length]!};
    minimum=Math.min(minimum,segmentToSegmentDistance(segment,edge));
    if(minimum<=EPSILON) return 0;
  }
  return minimum;
}
export function sweptSegmentHitsSegment(moving: Segment2D, translation: Point2D, stationary: Segment2D, clearance: number): boolean {
  const polygon=[moving.a,moving.b,
    {x:moving.b.x+translation.x,y:moving.b.y+translation.y},
    {x:moving.a.x+translation.x,y:moving.a.y+translation.y}];
  return segmentToPolygonDistance(stationary,polygon)<=Math.max(0,clearance)+EPSILON;
}
export function getArrowExitDistance(arrow: ArrowEntity,width: number,height: number): number {
  const body=sampleArrowPath(arrow.points), head=arrowHeadPoints(arrow), points=[...body,...head];
  const padding=arrow.width/2+1.5;
  switch(arrow.direction){
    case 'right':return Math.max(0,width-Math.min(...points.map(p=>p.x))+padding);
    case 'left':return Math.max(0,Math.max(...points.map(p=>p.x))+padding);
    case 'down':return Math.max(0,height-Math.min(...points.map(p=>p.y))+padding);
    case 'up':return Math.max(0,Math.max(...points.map(p=>p.y))+padding);
  }
}
export function getArrowExitTranslation(arrow: ArrowEntity,width: number,height: number): Point2D {
  const direction=directionVector(arrow.direction), distance=getArrowExitDistance(arrow,width,height);
  return {x:direction.x*distance,y:direction.y*distance};
}
function polygonEdges(polygon: Point2D[]): Segment2D[] {
  return polygon.map((point, index) => ({
    a: point,
    b: polygon[(index + 1) % polygon.length]!
  }));
}

function convexHull(points: Point2D[]): Point2D[] {
  const sorted = [...points]
    .map(point => ({ x: point.x, y: point.y }))
    .sort((a, b) => a.x - b.x || a.y - b.y);
  const unique = sorted.filter((point, index) =>
    index === 0 || Math.hypot(point.x - sorted[index - 1]!.x, point.y - sorted[index - 1]!.y) > EPSILON
  );
  if (unique.length <= 2) return unique;

  const lower: Point2D[] = [];
  for (const point of unique) {
    while (lower.length >= 2 && cross(lower[lower.length - 2]!, lower[lower.length - 1]!, point) <= EPSILON) lower.pop();
    lower.push(point);
  }

  const upper: Point2D[] = [];
  for (let index = unique.length - 1; index >= 0; index--) {
    const point = unique[index]!;
    while (upper.length >= 2 && cross(upper[upper.length - 2]!, upper[upper.length - 1]!, point) <= EPSILON) upper.pop();
    upper.push(point);
  }
  lower.pop();
  upper.pop();
  return [...lower, ...upper];
}

function polygonDistance(first: Point2D[], second: Point2D[]): number {
  if (first.length < 3 || second.length < 3) return Number.POSITIVE_INFINITY;
  if (pointInPolygon(first[0]!, second) || pointInPolygon(second[0]!, first)) return 0;
  let minimum = Number.POSITIVE_INFINITY;
  const firstEdges = polygonEdges(first);
  const secondEdges = polygonEdges(second);
  for (const a of firstEdges) {
    for (const b of secondEdges) {
      minimum = Math.min(minimum, segmentToSegmentDistance(a, b));
      if (minimum <= EPSILON) return 0;
    }
  }
  return minimum;
}

export function polygonsWithinDistance(first: Point2D[], second: Point2D[], clearance = 0): boolean {
  const safeClearance = Number.isFinite(clearance) ? Math.max(0, clearance) : 0;
  return polygonDistance(first, second) <= safeClearance + EPSILON;
}

export function sweptSegmentHitsPolygon(
  moving: Segment2D,
  translation: Point2D,
  stationaryPolygon: Point2D[],
  clearance: number
): boolean {
  const swept = convexHull([
    moving.a,
    moving.b,
    { x: moving.b.x + translation.x, y: moving.b.y + translation.y },
    { x: moving.a.x + translation.x, y: moving.a.y + translation.y }
  ]);
  if (swept.length >= 3) return polygonsWithinDistance(swept, stationaryPolygon, clearance);
  if (swept.length === 2) return segmentToPolygonDistance({ a: swept[0]!, b: swept[1]! }, stationaryPolygon) <= Math.max(0, clearance) + EPSILON;
  return swept.length === 1 && pointInPolygon(swept[0]!, stationaryPolygon);
}

export function sweptPolygonHitsSegment(
  movingPolygon: Point2D[],
  translation: Point2D,
  stationary: Segment2D,
  clearance: number
): boolean {
  const swept = convexHull([
    ...movingPolygon,
    ...movingPolygon.map(point => ({ x: point.x + translation.x, y: point.y + translation.y }))
  ]);
  if (swept.length >= 3) {
    return segmentToPolygonDistance(stationary, swept) <= Math.max(0, clearance) + EPSILON;
  }
  if (swept.length === 2) return segmentToSegmentDistance(stationary, { a: swept[0]!, b: swept[1]! }) <= Math.max(0, clearance) + EPSILON;
  return swept.length === 1 && pointToSegmentDistance(swept[0]!, stationary) <= Math.max(0, clearance) + EPSILON;
}

export function sweptPolygonHitsPolygon(
  movingPolygon: Point2D[],
  translation: Point2D,
  stationaryPolygon: Point2D[],
  clearance: number
): boolean {
  const swept = convexHull([
    ...movingPolygon,
    ...movingPolygon.map(point => ({ x: point.x + translation.x, y: point.y + translation.y }))
  ]);
  if (swept.length < 3) return false;
  return polygonsWithinDistance(swept, stationaryPolygon, clearance);
}

export function arrowShapesOverlap(first: ArrowEntity, second: ArrowEntity): boolean {
  const clearance = (first.width + second.width) / 2;
  const firstSegments = arrowBodySegments(first);
  const secondSegments = arrowBodySegments(second);
  const firstHead = arrowHeadPoints(first);
  const secondHead = arrowHeadPoints(second);

  return firstSegments.some(segment =>
    secondSegments.some(other => segmentToSegmentDistance(segment, other) <= clearance + EPSILON) ||
    segmentToPolygonDistance(segment, secondHead) <= clearance + EPSILON
  ) ||
    secondSegments.some(segment => segmentToPolygonDistance(segment, firstHead) <= clearance + EPSILON) ||
    polygonsWithinDistance(firstHead, secondHead, clearance);
}
