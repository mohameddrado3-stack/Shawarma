import { findArrowAtPoint } from './hit-testing';
import type { ArrowEntity } from './types';

interface ViewBox { x:number; y:number; width:number; height:number; }
interface PointerPoint { x:number; y:number; startX:number; startY:number; arrowId:number|null; }

export function normalizeArrowViewBox(value:string|null):string{
  if(!value)return '0 0 100 100';
  const parts=value.trim().replaceAll(',', ' ').split(' ').filter(Boolean).map(Number);
  if(parts.length!==4||parts.some(part=>!Number.isFinite(part))||parts[2]!<=0||parts[3]!<=0){
    return '0 0 100 100';
  }
  return parts.join(' ');
}

export class ArrowCameraControls {
  private readonly pointers=new Map<number,PointerPoint>();
  private gesture:'idle'|'tap'|'pan'|'pinch'='idle';
  private startBox:ViewBox={x:0,y:0,width:100,height:100};
  private primaryId:number|null=null;
  private startDistance=0;
  private startMidpoint={x:0,y:0};
  private suppressTap=false;
  private disposed=false;

  constructor(private readonly svg:SVGSVGElement,private readonly onTap:(arrowId:number|null)=>void,private readonly arrows:ArrowEntity[]=[]){
    svg.addEventListener('pointerdown',this.onPointerDown);
    svg.addEventListener('pointermove',this.onPointerMove);
    svg.addEventListener('pointerup',this.onPointerUp);
    svg.addEventListener('pointercancel',this.onPointerCancel);
    svg.addEventListener('lostpointercapture',this.onPointerCancel);
    svg.style.touchAction='none';
  }

  zoomIn():void{this.zoomBy(0.82);}
  zoomOut():void{this.zoomBy(1.22);}
  reset():void{this.setViewBox({x:0,y:0,width:100,height:100});}

  destroy():void{
    if(this.disposed)return;
    this.disposed=true;
    this.svg.removeEventListener('pointerdown',this.onPointerDown);
    this.svg.removeEventListener('pointermove',this.onPointerMove);
    this.svg.removeEventListener('pointerup',this.onPointerUp);
    this.svg.removeEventListener('pointercancel',this.onPointerCancel);
    this.svg.removeEventListener('lostpointercapture',this.onPointerCancel);
    this.pointers.clear();
  }

  private readonly onPointerDown=(event:PointerEvent):void=>{
    if(this.disposed)return;
    const arrowId=this.getArrowAtPointer(event);
    this.pointers.set(event.pointerId,{x:event.clientX,y:event.clientY,startX:event.clientX,startY:event.clientY,arrowId});
    try{this.svg.setPointerCapture(event.pointerId);}catch{/* Some embedded browsers do not expose capture. */}
    if(this.pointers.size===1){
      this.primaryId=event.pointerId;
      this.startBox=this.readViewBox();
      this.gesture='tap';
      this.suppressTap=false;
    }else if(this.pointers.size>=2){
      this.gesture='pinch';
      this.suppressTap=true;
      this.startBox=this.readViewBox();
      const pair=[...this.pointers.values()].slice(0,2);
      this.startDistance=this.distance(pair[0]!,pair[1]!);
      this.startMidpoint=this.midpoint(pair[0]!,pair[1]!);
    }
  };

  private getArrowAtPointer(event:PointerEvent):number|null{
    try{
      const matrix=this.svg.getScreenCTM();
      if(matrix){
        const point=this.svg.createSVGPoint();point.x=event.clientX;point.y=event.clientY;
        const local=point.matrixTransform(matrix.inverse());
        return findArrowAtPoint(this.arrows,{x:local.x,y:local.y});
      }
    }catch{/* Fall back to the SVG event target when matrix conversion is unavailable. */}
    const target=event.target instanceof Element?event.target.closest<HTMLElement>('[data-arrow-id]'):null;
    const parsed=target?.dataset.arrowId;
    return parsed&&Number.isSafeInteger(Number(parsed))?Number(parsed):null;
  }

  private readonly onPointerMove=(event:PointerEvent):void=>{
    const pointer=this.pointers.get(event.pointerId);
    if(!pointer||this.disposed)return;
    pointer.x=event.clientX;pointer.y=event.clientY;
    if(this.pointers.size>=2){
      this.gesture='pinch';this.suppressTap=true;
      this.updatePinch();
      return;
    }
    if(this.primaryId!==event.pointerId)return;
    const deltaX=event.clientX-pointer.startX,deltaY=event.clientY-pointer.startY;
    if(this.gesture==='tap'&&Math.hypot(deltaX,deltaY)>=7)this.gesture='pan';
    if(this.gesture==='pan'){
      const rect=this.svg.getBoundingClientRect();
      if(rect.width<=0||rect.height<=0)return;
      const width=this.startBox.width,height=this.startBox.height;
      this.setViewBox(this.clampBox({
        x:this.startBox.x-deltaX*width/rect.width,
        y:this.startBox.y-deltaY*height/rect.height,
        width,height
      }));
    }
  };

  private readonly onPointerUp=(event:PointerEvent):void=>{
    const pointer=this.pointers.get(event.pointerId);
    if(pointer&&this.pointers.size===1&&this.gesture==='tap'&&!this.suppressTap)this.onTap(pointer.arrowId);
    this.pointers.delete(event.pointerId);
    if(this.pointers.size===0){this.gesture='idle';this.primaryId=null;this.suppressTap=false;}
    else{
      const remaining=[...this.pointers.entries()][0]!;
      this.primaryId=remaining[0];
      remaining[1].startX=remaining[1].x;remaining[1].startY=remaining[1].y;
      this.startBox=this.readViewBox();
      this.gesture='pan';
      this.suppressTap=true;
    }
  };

  private readonly onPointerCancel=(event:PointerEvent):void=>{
    if(!this.pointers.has(event.pointerId))return;
    this.pointers.delete(event.pointerId);
    this.suppressTap=true;

    if(this.pointers.size===0){
      this.gesture='idle';
      this.primaryId=null;
      this.startDistance=0;
      return;
    }

    const remaining=[...this.pointers.entries()];
    this.primaryId=remaining[0]![0];
    this.startBox=this.readViewBox();

    if(remaining.length===1){
      const pointer=remaining[0]![1];
      pointer.startX=pointer.x;
      pointer.startY=pointer.y;
      this.gesture='pan';
      this.startDistance=0;
      return;
    }

    const pair=remaining.slice(0,2).map(([,pointer])=>pointer);
    this.gesture='pinch';
    this.startDistance=this.distance(pair[0]!,pair[1]!);
    this.startMidpoint=this.midpoint(pair[0]!,pair[1]!);
  };

  private updatePinch():void{
    if(this.pointers.size<2||this.startDistance<=0)return;
    const pair=[...this.pointers.values()].slice(0,2);
    const distance=this.distance(pair[0]!,pair[1]!);
    const midpoint=this.midpoint(pair[0]!,pair[1]!);
    const rect=this.svg.getBoundingClientRect();
    if(rect.width<=0||rect.height<=0)return;
    const width=Math.max(42,Math.min(112,this.startBox.width*this.startDistance/Math.max(1,distance)));
    const worldX=this.startBox.x+(this.startMidpoint.x-rect.left)/rect.width*this.startBox.width;
    const worldY=this.startBox.y+(this.startMidpoint.y-rect.top)/rect.height*this.startBox.height;
    const box={
      x:worldX-(midpoint.x-rect.left)/rect.width*width,
      y:worldY-(midpoint.y-rect.top)/rect.height*width,
      width,height:width
    };
    this.setViewBox(this.clampBox(box));
  }

  private zoomBy(factor:number):void{
    const current=this.readViewBox();
    const width=Math.max(42,Math.min(112,current.width*factor));
    const centerX=current.x+current.width/2,centerY=current.y+current.height/2;
    this.setViewBox(this.clampBox({x:centerX-width/2,y:centerY-width/2,width,height:width}));
  }

  private readViewBox():ViewBox{
    const box=this.svg.viewBox.baseVal;
    return {x:box.x,y:box.y,width:box.width||100,height:box.height||100};
  }
  private setViewBox(box:ViewBox):void{this.svg.setAttribute('viewBox',`${box.x} ${box.y} ${box.width} ${box.height}`);}
  private clampBox(box:ViewBox):ViewBox{
    const width=Math.max(42,Math.min(112,box.width));
    const min=-12,max=100-width+12;
    return {x:Math.max(min,Math.min(max,box.x)),y:Math.max(min,Math.min(max,box.y)),width,height:width};
  }
  private distance(a:PointerPoint,b:PointerPoint):number{return Math.hypot(a.x-b.x,a.y-b.y);}
  private midpoint(a:PointerPoint,b:PointerPoint):{x:number;y:number}{return{x:(a.x+b.x)/2,y:(a.y+b.y)/2};}
}
