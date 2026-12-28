import type { ArrowSession } from './types';

export function undoLastArrow(session:ArrowSession):ArrowSession{
  if(session.undosRemaining<=0||session.history.length===0)return session;
  const history=[...session.history],restoredArrowId=history.pop()!;
  return {...session,removedArrowIds:session.removedArrowIds.filter(id=>id!==restoredArrowId),
    history,undosRemaining:session.undosRemaining-1,complete:false};
}
export function resetArrowBoard(session:ArrowSession):ArrowSession{
  return {...session,removedArrowIds:[],history:[],complete:false};
}
