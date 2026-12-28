import {describe,expect,it} from 'vitest';
import {getAllArrowPuzzleLevels,getArrowPuzzleLevel,validateArrowPuzzleLevel} from '../../src/games/arrow-puzzle/level-data';
import {getAvailableArrowIds} from '../../src/games/arrow-puzzle/collision-engine';
import {solveArrowPuzzle} from '../../src/games/arrow-puzzle/solver';

describe('Arrow Puzzle level set',()=>{
  it('creates 20 valid, distinct and solvable layouts',()=>{
    const levels=getAllArrowPuzzleLevels();
    expect(levels).toHaveLength(20);
    const keys=new Set<string>();
    for(const level of levels){
      expect(validateArrowPuzzleLevel(level)).toEqual([]);
      const key=level.arrows.map(arrow=>arrow.direction+':'+arrow.points.map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(';')).join('|');
      keys.add(key);
      const solution=solveArrowPuzzle(level);
      expect(solution).not.toBeNull();
      const removed:number[]=[];
      for(const id of solution!.arrowIds){
        expect(getAvailableArrowIds(level,removed)).toContain(id);
        removed.push(id);
      }
      expect(removed).toHaveLength(level.arrows.length);
      expect(getAvailableArrowIds(level,removed)).toEqual([]);
    }
    expect(keys.size).toBe(20);
  });

  it('uses five authored layout families with increasing board density', () => {
    const levels = getAllArrowPuzzleLevels();
    const counts = new Set(levels.map(level => level.arrows.length));
    expect(counts.has(5)).toBe(true);
    expect(counts.has(6)).toBe(true);
    expect(counts.has(7)).toBe(true);
    const layoutFamilies = new Set(levels.map(level => level.layoutVariant));
    expect(layoutFamilies.size).toBe(5);
    const geometrySignatures = new Set(levels.map(level =>
      JSON.stringify(level.arrows.map(arrow => ({ direction: arrow.direction, points: arrow.points })))
    ));
    expect(geometrySignatures.size).toBe(20);
  });

  it('rejects stage numbers outside the fixed 20 stages',()=>{
    expect(()=>getArrowPuzzleLevel(0)).toThrow();
    expect(()=>getArrowPuzzleLevel(21)).toThrow();
  });
});
