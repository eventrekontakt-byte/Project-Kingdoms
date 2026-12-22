// CSS-pixel viewport, stable map coordinates. All gestures use the same camera.
export class AtlasCamera {
 constructor(width,height,maxZoom=8){this.width=width;this.height=height;this.maxZoom=maxZoom;this.zoom=1;this.w=1;this.h=1;this.fitScale=1;this.x=0;this.y=0;}
 get scale(){return this.fitScale*this.zoom;}
 resize(w,h){
  const center=this.point(this.w/2,this.h/2);
  this.w=Math.max(1,w);this.h=Math.max(1,h);
  this.fitScale=Math.min(this.w/this.width,this.h/this.height);
  this.x=this.w/2-center.x*this.scale;this.y=this.h/2-center.y*this.scale;this.clamp();return this;
 }
 clamp(){
  const bound=(offset,view,extent)=>extent<=view?(view-extent)/2:Math.min(0,Math.max(view-extent,offset));
  this.x=bound(this.x,this.w,this.width*this.scale);this.y=bound(this.y,this.h,this.height*this.scale);return this;
 }
 reset(){this.zoom=1;this.x=(this.w-this.width*this.scale)/2;this.y=(this.h-this.height*this.scale)/2;return this;}
 point(x,y){return {x:(x-this.x)/this.scale,y:(y-this.y)/this.scale};}
 screen(x,y){return {x:this.x+x*this.scale,y:this.y+y*this.scale};}
 pan(dx,dy){this.x+=dx;this.y+=dy;return this.clamp();}
 zoomAt(factor,x=this.w/2,y=this.h/2,toX=x,toY=y){
  const p=this.point(x,y);this.zoom=Math.min(this.maxZoom,Math.max(1,this.zoom*factor));
  this.x=toX-p.x*this.scale;this.y=toY-p.y*this.scale;return this.clamp();
 }
}
