import {describe,expect,it} from 'vitest';
import {
  getArrowExitDistance,
  getArrowExitTranslation,
  segmentToSegmentDistance,
  segmentsIntersect,
  sweptPolygonHitsPolygon,
  sweptPolygonHitsSegment,
  sweptSegmentHitsPolygon,
  sweptSegmentHitsSegment
} from '../../src/games/arrow-puzzle/geometry';
import type {ArrowEntity} from '../../src/games/arrow-puzzle/types';

const arrow=(direction:ArrowEntity['direction'],points:ArrowEntity['points']):ArrowEntity=>({id:1,direction,points,width:3.2,color:'#fff'});

describe('Arrow Puzzle geometry',()=>{
  it('uses the four cardinal exit directions and clears the trailing body',()=>{
    expect(getArrowExitTranslation(arrow('right',[{x:20,y:50},{x:40,y:50}]),100,100).x).toBeGreaterThan(80);
    expect(getArrowExitTranslation(arrow('left',[{x:20,y:50},{x:40,y:50}]),100,100).x).toBeLessThan(0);
    expect(getArrowExitTranslation(arrow('up',[{x:50,y:20},{x:50,y:40}]),100,100).y).toBeLessThan(0);
    expect(getArrowExitTranslation(arrow('down',[{x:50,y:20},{x:50,y:40}]),100,100).y).toBeGreaterThan(60);
  });
  it('detects segment crossings and minimum distance',()=>{
    const a={a:{x:0,y:0},b:{x:10,y:0}},b={a:{x:5,y:-5},b:{x:5,y:5}};
    expect(segmentsIntersect(a,b)).toBe(true);
    expect(segmentToSegmentDistance(a,b)).toBe(0);
  });
  it('detects a crossing anywhere along the translated segment sweep',()=>{
    const moving={a:{x:0,y:0},b:{x:10,y:0}};
    const stationary={a:{x:50,y:-10},b:{x:50,y:10}};
    expect(sweptSegmentHitsSegment(moving,{x:100,y:0},stationary,2)).toBe(true);
  });
  it('detects near misses within arrow thickness but permits safe clearance',()=>{
    const moving={a:{x:0,y:0},b:{x:10,y:0}},translation={x:0,y:20};
    expect(sweptSegmentHitsSegment(moving,translation,{a:{x:5,y:21},b:{x:5,y:25}},2)).toBe(true);
    expect(sweptSegmentHitsSegment(moving,translation,{a:{x:5,y:25},b:{x:5,y:30}},2)).toBe(false);
  });
  it('detects a swept shaft passing through the filled interior of an arrowhead',()=>{
    const moving={a:{x:0,y:5},b:{x:10,y:5}};
    const stationaryHead=[{x:4,y:6},{x:6,y:6},{x:5,y:8}];
    expect(sweptSegmentHitsPolygon(moving,{x:0,y:10},stationaryHead,0)).toBe(true);
  });
  it('detects a translating filled arrowhead crossing a stationary shaft',()=>{
    const movingHead=[{x:0,y:0},{x:3,y:0},{x:1.5,y:3}];
    const stationary={a:{x:6,y:1},b:{x:7,y:1}};
    expect(sweptPolygonHitsSegment(movingHead,{x:10,y:0},stationary,0)).toBe(true);
  });
  it('detects overlap between the swept arrowhead interior and another filled head',()=>{
    const movingHead=[{x:0,y:0},{x:3,y:0},{x:1.5,y:3}];
    const stationaryHead=[{x:6,y:.5},{x:7,y:.5},{x:6.5,y:1.5}];
    expect(sweptPolygonHitsPolygon(movingHead,{x:10,y:0},stationaryHead,0)).toBe(true);
  });
  it('produces a positive finite exit distance',()=>{
    const item=arrow('right',[{x:10,y:10},{x:50,y:10}]);
    expect(getArrowExitDistance(item,100,100)).toBeGreaterThan(0);
  });
});
