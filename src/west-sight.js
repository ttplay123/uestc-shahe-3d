import {wallVolume} from './xin-occlusion.js';
import {west,gymFace,monument,stoneProfile,run} from './west-layout.js';

// Conservative opaque sections inside the buildings as seen from the
// bridge. Stop below the eaves and before openings, especially the two
// passages and the glass fence at the end of the stone inscription.
const screens=[];
function screen(f,x,z,X,Z,h){
 const a=f.at(x,z),b=f.at(X,Z);
 for(const face of [run(a,b),run(b,a)])screens.push([face,-face.len/2,face.len/2,h])
}
screen(gymFace,-31,-2.84,31,-2.84,15.6);
screen(gymFace,30.95,-2.85,30.95,-49,15.6);
screen(monument,-monument.len/2+.07,0,monument.len/2-.07,0,stoneProfile.top-.05);
for(const [x,X] of [[-9.03,-2.76],[17.76,23.26]]){
 screen(west,x,-1.95,X,-1.95,3.91);
 screen(west,(x+X)/2,-5.39,(x+X)/2,.5,3.91)
}
// Recess the planes within the solid library wings and the street block.
screen(west,60,-20,132,-19.2,7.02);
screen(west,60,-20,60,-35,7.02);
screen(west,110,-84,110,-133,16.9);
screen(west,111,-116,171,-116,16.9);
screen(west,162,-84,162,-124,16.9);
screen(west,22,93.7,57,97.2,14.8);
screen(west,-71,82,-27,63.4,17.8);

export function westScreens(eye){
 if(eye.y<.7||eye.y>10.7)return;
 const [x,z]=west.local([eye.x,-eye.z]);
 if(x< -68||x>94||z< -24||z>50)return;
 const tests=[];
 for(const screen of screens){
   const hidden=wallVolume(screen,eye,182,137);
   if(hidden)tests.push(hidden)
 }
 return tests
}
