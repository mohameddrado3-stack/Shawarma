import {describe,expect,it} from 'vitest';
import {SafeStorage} from '../../src/core/storage';
import {getArrowPuzzleLevel} from '../../src/games/arrow-puzzle/level-data';
import {createArrowSession,normalizeArrowSession,saveArrowSession,loadArrowSession} from '../../src/games/arrow-puzzle/session-store';
import {resetArrowBoard,undoLastArrow} from '../../src/games/arrow-puzzle/undo-system';

function memoryStorage():Storage{
  const data=new Map<string,string>();
  return {get length(){return data.size;},clear:()=>data.clear(),getItem:(key:string)=>data.get(key)??null,
    key:(index:number)=>[...data.keys()][index]??null,removeItem:(key:string)=>{data.delete(key);},
    setItem:(key:string,value:string)=>{data.set(key,String(value));}} as Storage;
}

describe('Arrow Puzzle sessions and tools',()=>{
  it('starts with three hearts and two uses of each tool',()=>{
    const session=createArrowSession(getArrowPuzzleLevel(1));
    expect(session.hearts).toBe(3);
    expect(session.hintsRemaining).toBe(2);
    expect(session.undosRemaining).toBe(2);
  });
  it('undoes one exited arrow without refunding hearts or tools',()=>{
    const level=getArrowPuzzleLevel(1),session=createArrowSession(level);
    const changed={...session,removedArrowIds:[3],history:[3],hearts:2,hintsRemaining:1,undosRemaining:2};
    const result=undoLastArrow(changed);
    expect(result.removedArrowIds).toEqual([]);
    expect(result.hearts).toBe(2);
    expect(result.hintsRemaining).toBe(1);
    expect(result.undosRemaining).toBe(1);
  });
  it('resets the board without replenishing tools or hearts',()=>{
    const level=getArrowPuzzleLevel(1);
    const changed={...createArrowSession(level),removedArrowIds:[3],history:[3],hearts:1,hintsRemaining:0,undosRemaining:1};
    const reset=resetArrowBoard(changed);
    expect(reset.removedArrowIds).toEqual([]);
    expect(reset.hearts).toBe(1);
    expect(reset.hintsRemaining).toBe(0);
    expect(reset.undosRemaining).toBe(1);
  });
  it('preserves zero hearts until an explicit retry creates a fresh session',()=>{
    const level=getArrowPuzzleLevel(1);
    const changed={...createArrowSession(level),removedArrowIds:[3],history:[3],hearts:0,hintsRemaining:0,undosRemaining:0};
    const restored=normalizeArrowSession(changed,level);
    expect(restored.hearts).toBe(0);
    expect(restored.removedArrowIds).toEqual([3]);
    const retry=createArrowSession(level);
    expect(retry.hearts).toBe(3);
    expect(retry.hintsRemaining).toBe(2);
    expect(retry.undosRemaining).toBe(2);
    expect(retry.removedArrowIds).toEqual([]);
  });
  it('validates saved inventory, removed arrows and session completion',()=>{
    const level=getArrowPuzzleLevel(1),base=createArrowSession(level);
    const restored=normalizeArrowSession({...base,removedArrowIds:[1,1,999],hearts:8,hintsRemaining:-1,undosRemaining:3,history:[1,999]},level);
    expect(restored.removedArrowIds).toEqual([1]);
    expect(restored.hearts).toBe(3);
    expect(restored.hintsRemaining).toBe(0);
    expect(restored.undosRemaining).toBe(2);
    expect(restored.history).toEqual([1]);
    expect(restored.complete).toBe(false);
  });
  it('saves and restores a local session',()=>{
    const store=new SafeStorage(memoryStorage()),level=getArrowPuzzleLevel(2);
    const session={...createArrowSession(level),removedArrowIds:[3],history:[3],hearts:2};
    expect(saveArrowSession(session,store)).toBe(true);
    expect(loadArrowSession(level,store)).toEqual(session);
  });
});
