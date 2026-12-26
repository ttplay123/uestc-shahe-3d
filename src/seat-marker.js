import * as T from 'three';
import {teachingLayer} from './teaching-view.js';
import {shopLayer} from './market-view.js';
import {dormRenderLayer} from './xin3-kit.js';
import {smooth} from './motor.js';

// One small depth-tested pin for the current target only. Re-use the
// texture for every chair. Its screen size need not depend on world scale.
export function seatMarker(scene){
 const canvas=document.createElement('canvas');
 canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.beginPath();
 ctx.moveTo(48,90);
 ctx.bezierCurveTo(43,89,14,57,14,40);
 ctx.arc(48,40,34,Math.PI,2*Math.PI);
 ctx.bezierCurveTo(82,57,53,89,48,90);
 ctx.closePath();
 ctx.fillStyle='#086154';ctx.fill();
 ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.stroke();
 ctx.beginPath();ctx.moveTo(32,36);ctx.lineTo(48,50);ctx.lineTo(64,36);
 ctx.lineWidth=8;ctx.lineJoin=ctx.lineCap='round';ctx.stroke();
 const map=new T.CanvasTexture(canvas);
 map.colorSpace=T.SRGBColorSpace;
 const eye=new T.Vector3();
 const pin=new T.Sprite(new T.SpriteMaterial({map,toneMapped:false,depthWrite:false,fog:false}));
 pin.visible=false;
 pin.center.set(.5,.07);
 pin.layers.enable(shopLayer);
 pin.layers.enable(dormRenderLayer);
 pin.layers.enable(teachingLayer);
 pin.renderOrder=12;
 scene.add(pin);
 return (seat,camera,pixels,actor,feet)=>{
   pin.visible=!!seat;
   if(!seat)return;
   pin.position.set(seat.p[0],seat.floor+seat.h+(seat.kind==='wing'?.64:seat.kind==='stand'?.263:.476),-seat.p[1]);
   if(actor){
     const dx=actor[0]-camera.position.x,dy=actor[1]+camera.position.z;
     const reach=Math.hypot(dx,dy);
     if(reach>.3){
       const x=seat.p[0]-actor[0],y=seat.p[1]-actor[1];
       const side=Math.abs(x*dy-y*dx)/reach,depth=(x*dx+y*dy)/reach;
       const conceal=(1-smooth(.18,.43,side))*smooth(-.18,.03,depth);
       const top=feet+1.768+(feet+1.768-camera.position.y)*depth/reach;
       pin.position.y+=Math.max(0,top-pin.position.y)*conceal
     }
   }
   // Close to a window the walk lens retracts to eye level. A low chair
   // may then be below the viewport. Lift the pin only along the chair's
   // vertical axis to keep it above the action button. Respect depth.
   eye.copy(pin.position).applyMatrix4(camera.matrixWorldInverse);
   if(eye.z>-.091){pin.visible=false;return}
   const inv=camera.matrixWorldInverse.elements;
   const slope=.286/camera.projectionMatrix.elements[5];
   const raise=(eye.z*slope-eye.y)/Math.max(.2,inv[5]-inv[6]*slope);
   if(raise>0){
     pin.position.y+=Math.min(.69,raise);
     eye.copy(pin.position).applyMatrix4(camera.matrixWorldInverse)
   }
   const scale=Math.min(.305,-58*eye.z/camera.projectionMatrix.elements[5]/Math.max(260,pixels));
   pin.scale.set(scale,scale,1)
 }
}
