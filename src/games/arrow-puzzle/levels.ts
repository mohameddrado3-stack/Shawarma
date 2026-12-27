import type { Arrow } from './types';
const palette=['#f5c77f','#ef9db8','#82d5cf','#b9a3e8','#f29b78','#a9c8f0'];
const make=(id:string,points:[number,number][],direction:Arrow['direction'],color:number):Arrow=>({id,points:points.map(([x,y])=>({x,y})),direction,color:palette[color%palette.length]});
export const levels:Arrow[][]=[
 [make('a',[[1,1],[1,2],[1,3]],'up',0),make('b',[[4,1],[3,1],[2,1]],'right',1),make('c',[[2,5],[3,5],[4,5]],'down',2)],
 [make('a',[[1,1],[2,1],[3,1]],'left',0),make('b',[[4,2],[4,3],[4,4]],'up',1),make('c',[[1,4],[2,4],[3,4]],'down',2),make('d',[[2,2],[2,3]],'right',3)],
 [make('a',[[1,1],[1,2],[2,2]],'up',0),make('b',[[4,1],[3,1],[3,2]],'right',1),make('c',[[1,4],[2,4],[2,3]],'down',2),make('d',[[4,4],[3,4],[3,3]],'left',3)],
 ...Array.from({length:17},(_,i)=>{const n=5+(i%3);return Array.from({length:n},(_,j)=>{const x=1+(j%4),y=1+Math.floor(j/4);const d:Arrow['direction']=(['up','right','down','left'] as const)[(i+j)%4];const pts:[number,number][]=d==='up'?[[x,y+2],[x,y+1],[x,y]]:d==='down'?[[x,y],[x,y+1],[x,y+2]]:d==='left'?[[x+2,y],[x+1,y],[x,y]]:[[x,y],[x+1,y],[x+2,y]];return make('a'+j,pts,d,j+i);});})
];