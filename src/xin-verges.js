import {trailLeft,trailRight} from './xin-north-plan.js';
import {xin} from './places.js';

const {gardenEdge:edge,home,guiFront:{facade},college,six,reform}=xin;

// Stationing starts inside the gate and increases towards SF. Positive v
// points from the wall into the lane. The counts are estimated from photos.
export const parkingRows=[
 {start:9.72,step:5.59,count:9,back:-2.99,front:-.32,across:false},
 {start:78.44,step:2.55,count:10,back:-2.37,front:2.81,across:true}
].map(row=>({...row,end:row.start+row.step*row.count}));
export const parkingBays=parkingRows.flatMap(({start,step,count,back,front,across})=>
 Array.from({length:count},(_,i)=>{
   const u=start+(i+.5)*step,v=(back+front)/2;
   return {u,v,across,ring:[[u-step/2,back],[u+step/2,back],[u+step/2,front],[u-step/2,front]].map(p=>edge.at(...p))}
 }));
export const oldTrees=[[25.92,5.16,6.31,15.74],[37.89,5.72,6.88,16.75]];
export const binBay=xin.frame(edge.at(62.91,10.64),edge.az-Math.PI*.5);
export const binApron=[[60.65,10.95],[61.03,10.71],[61.32,10.29],[61.59,9.66],[61.98,9.31],
 [62.45,9.17],[63.67,9.17],[64.22,9.35],[64.58,9.72],[64.84,10.32],[65.21,10.81],[65.71,11.39],
 [65.74,12.34],[60.42,12.34]];
export const directionPost=[61.07,.02];
export const vanBay=xin.frame(edge.at(105.78,1.99),edge.az+Math.PI*.08);
export const palmBed=[[-1.97,.09],[-1.96,1.919],[-7.83,1.88],[-9.38,1.17],[-10.04,-.56],[-9.87,-3.01],[-3.43,-27.82],[-1.21,-27.86],[-1.21,-9.03],[-3.51,-8.48],[-5.16,-7.19],[-5.84,-6.14],[-6.04,-4.22],[-5.83,-2.91],[-5.18,-1.65],[-4.4,-.87],[-3.41,-.21]];

// Same footprints for raised edging, road cut-outs, the 2D plan and contact.
// Coordinates trace the ground, including the rounded returns at driveways.
export const planting=[];
function bed(face,outline,kind='grass',rise=.158){
 planting.push({face,outline,ring:outline.map(p=>face.at(...p)),kind,rise})
}
function strip(f,x,z,X,Z,kind='shade',rise=.142,r=.38){
 r=Math.min(r,(X-x)/2,(Z-z)/2);
 bed(f,[[x+r,z],[X-r,z],[X-.27*r,z+.27*r],[X,z+r],[X,Z-r],[X-.27*r,Z-.27*r],
   [X-r,Z],[x+r,Z],[x+.27*r,Z-.27*r],[x,Z-r],[x,z+r],[x+.27*r,z+.27*r]],kind,rise)
}
// Steel service doors and the short drive. A stone path crosses the low
// liriope on the left; the boulder on the right sits inside the kerb.
bed(facade,[[24.27,1.08],[29.53,1.08],[29.98,1.28],[30.12,1.78],[30.12,5.14],
 [30.01,5.99],[29.63,6.8],[29.02,7.39],[28.24,7.72],[27.39,7.87],[25.47,7.89],
 [24.57,7.77],[23.85,7.47],[23.25,6.91],[22.98,6.26],[22.96,5.56],[23.29,4.87],
 [23.94,4.32],[24.26,3.35]],'liriope',.201);
bed(facade,[[35.04,1.38],[38.99,1.47],[39.92,2.03],[41.46,4.52],[42.42,7.84],
 [42.31,8.71],[41.92,9.48],[41.17,9.92],[40.37,10.05],[38.49,10.01],[37.32,9.79],
 [36.29,9.24],[35.54,8.45],[35.07,7.24],[34.89,5.82],[34.89,1.76]],'liriope',.176);
// The verge widens past the last parallel bay, then narrows to a tree
// strip behind the perpendicular row. Preserve the open asphalt between rows.
bed(edge,[[-.48,-4.87],[104.56,-4.87],[104.58,-2.66],[78.96,-2.66],
 [78.35,-2.46],[77.96,-2.01],[77.89,-1.56],[77.89,1.46],[77.73,1.97],
 [77.32,2.42],[76.72,2.56],[61.81,2.56],[61.23,2.41],[60.79,1.96],
 [60.62,1.36],[60.62,-2.1],[60.38,-2.76],[59.88,-3.09],[59.19,-3.19],
 [.23,-3.19],[-.33,-3.31],[-.48,-3.79]],'border',.161);
// Narrow groundcover along the college and building 6 follows the angle
// of the road. Leave clear gaps at stairs, bins and the college sign.
bed(college,[[-21.54,.17],[-7.69,.17],[-7.69,1.29],[-7.98,1.49],[-20.91,1.75],[-21.45,1.49]],'shade');
bed(college,[[5.42,.17],[17.16,.17],[17.16,.82],[16.89,1.02],[5.82,1.24],[5.42,1.05]],'shade');
bed(six,[[4.61,.17],[29.37,.17],[29.37,1.01],[28.9,1.27],[4.89,2.12],[4.61,1.85]],'shade');
bed(six,[[-24.22,-.98],[-20.73,-.98],[-20.74,.17],[-4.62,.17],[-4.62,2.03],[-5.02,2.43],
 [-23.81,3.09],[-24.22,2.72]],'shade');
bed(reform,[[20.12,-.64],[29.69,-3.74],[32.13,-5.64],[33.08,-5.42],[34.52,-2.76],[35.25,-.48],[35.31,1.68],
 [34.86,2.72],[33.93,3.19],[21.11,6.03],[20.11,5.74]],'grass');
// Woven-brick courts. The access to each residence and each end door is open.
strip(home,-29.89,13.62,31.65,18.12);
strip(home,6.05,.12,29.19,2.77);
strip(home,-30.39,.13,-27.01,2.96);
strip(home,-11.64,1.59,-10.39,2.96);
strip(home,-30.03,31.56,-5.9,33.65);
strip(home,4.87,31.56,33.21,33.65);
strip(home,-29.99,44.07,-5.91,46.52);
strip(home,4.72,44.07,33.39,46.52);
bed(home,[[-29.37,60.29],[29.3,60.17],[29.3,63.74],[28.59,64.56],
 [26.44,64.74],[-27.98,62.03],[-28.96,61.8],[-29.37,61.38]],'shade');
// Two planted corners frame the footpath into the three-door courtyard.
bed(home,[[40.96,8.52],[44.14,8.61],[48.17,26.51],[45.37,27.78],[44.06,31.14],[42.23,32.11],
 [41.82,31.86],[41.41,31.28],[40.79,10.55]],'shade');
bed(home,[[41.63,43.06],[42.09,42.47],[43.73,42.46],[45.76,46.95],[41.72,47.99]],'shade');
// Opposite Xin 3, between the tea-room windows and the viewing stairs.
bed(home,[[40.36,3.53],[40.53,2.69],[41.14,2.08],[42.14,1.67],[53.88,-.62],
 [55.74,-.52],[59.01,-1.14],[60.03,.47],[59.42,1.54],[44.37,8.18],[41.54,8.02],
 [40.84,7.41],[40.49,6.31]],'liriope');
// The old tree is in a narrow island next to the stairs. Leave the
// drive to the shutter open between this island and the last palm.
const {row}=xin.north;
bed(row,[[-3.92,5.07],[-3.42,4.21],[-2.61,3.83],[-2.35,4.78],[-2.61,11.48],
 [-3.29,11.78],[-3.84,10.67],[-4.11,7.02]],'shade');
bed(row,[[-25.44,9.78],[-8.02,9.57],[-7.99,14.67],[-8.23,15.68],[-9.02,16.48],
 [-10.01,16.92],[-23.87,14.68],[-25.09,14.07],[-25.58,12.93]],'grass',.112);
bed(row,[[-39.87,.73],[-38.82,.73],[-38.25,1.29],[-38.25,10.52],
 [-38.98,11.18],[-40.07,10.93],[-40.18,1.42]],'shade');
bed(row,[[-44.95,1.96],[-42.97,2.12],[-41.64,6.84],[-41.17,14.09],[-40.26,19.87],
 [-40.47,23.84],[-41.06,25.57],[-42.63,26.32],[-44.95,26.47]],'border');
bed(row,[[-30.63,24.24],[-30.16,23.61],[-28.33,23.37],[-16.27,24.09],
 [-15.71,25.7],[-16.59,29.69],[-20.52,33.27],[-24.85,36.78],
 [-30.98,37.02],[-31.84,36.65],[-31.39,31.48],[-29.64,30.81],
 [-29.69,25.34],[-30.68,25.31]],'shade');
bed(row,[[-65.94,34.57],[-45.2,34.63],[-45.27,37.26],[-46.31,38.28],
 [-63.46,38.36],[-65.66,37.99]],'shade');
bed(row,[...trailLeft,[-29.19,69.83],[-25.96,69.28],[-23.96,62.77],
 [-20.63,47.76],[-20.61,38.55],[-24.37,37.82],[-30.92,37.91]],'shade',.097);
bed(row,[...trailRight,[-38.76,69.83],[-42.57,55.81],[-43.81,48.34],
 [-37.64,48.17],[-37.5,44.18],[-36.18,43.11]],'shade',.097);
bed(row,[[-38.75,69.92],[-26.73,69.92],[-27.93,74.89],[-36.62,75.81],[-38.3,73.75]],'shade');
// The clipped bed continues around each end wall but stops at the
// flush red-brick entries. The white poles stand in soil, off the road.
bed(home,[[29.64,-6.51],[33.28,-6.12],[33.48,.67],[33.37,1.93],[32.86,2.54],
 [31.83,2.79],[29.64,2.79]],'shade');
bed(home,[[31.94,13.96],[32.56,14.21],[33.26,14.87],[33.81,16.28],[34.08,31.26],
 [33.91,31.42],[33.44,31.44],[29.57,31.25],[29.57,18.72],[31.94,18.22]],'shade');
bed(home,[[30.13,46.94],[33.53,46.81],[34.27,47.52],[34.79,62.05],[34.54,63.34],
 [33.99,64.07],[33.21,64.45],[30.13,64.66]],'shade');
