import {site,span,grid,offset} from './north-grid.js';
import {spatialIndex} from './solids.js';
import {gymSides} from './gym-plan.js';

// Retain the survey polygons. Only their street faces have a measured
// direction and a photographic reference for the projecting details.
export const third=grid(23.09,-81.30,-.00223);
export const fourth=span(site(-62.94,-14.48),site(-25.92,-14.11));
export const software=span(site(11.49,25.89),site(11.58,44.86));
export const gymPorch=offset(gymSides[1],-9.18,0);
export const gardenArt=grid(11.31,-119.41,-.31);
export const gardenSeats=[grid(-47.2,-114.13,-Math.PI/2),grid(-47.2,-107.84,-Math.PI/2),
 grid(24.47,-124.92),grid(35.87,-125.5),grid(46.35,-125.55)];
export const AC=spatialIndex(9);
for(const s of [-1,1]){
 AC.box(third.at(s*3.58,1.66),third.az,.42,3.4);
 AC.box(software.at(s*4.09,4.13),software.az,.663,.677)
}
AC.box(third.at(0,.133),third.az,7.04,.266);
AC.box(software.at(0,.6),software.az,18.98,1.189);
AC.box(fourth.at(0,1.374),fourth.az,fourth.len-.13,2.91);
AC.box(fourth.at(0,3.29),fourth.az,fourth.len-1.08,.98);
AC.box(gymPorch.at(0,.986),gymPorch.az,6.01,.55);
AC.box(gymPorch.at(9.31,1.974),gymPorch.az,10.51,1.86);
AC.box(gardenArt.center,gardenArt.az,2.72,1.66);
AC.disc(site(17.39,-113.3),.181);
for(const f of gardenSeats)AC.box(f.center,f.az,2.89,.59);
export const academicBlocked=AC.blocked;
export function academicLevel(p,smooth=true){
 const [u,z]=gymPorch.local(p);
 if(Math.abs(u)>3.25||z<.7||z>=2.7)return 0;
 return smooth?Math.min(.306,(2.7-z)*.31):z<2.28?.306:.153
}
export function customBay(id,pt){
 if(id==='A44'){
   const [x,z]=third.local(pt);
   return Math.abs(x)<4.23&&Math.abs(z)<.3
 }
 if(id==='A33'){
   const [x,z]=fourth.local(pt);
   return Math.abs(x)<fourth.len*.5&&Math.abs(z)<.23
 }
 if(id==='A27'){
   const [x,z]=software.local(pt);
   return Math.abs(x)<9.56&&Math.abs(z)<.3
 }
 return false
}
