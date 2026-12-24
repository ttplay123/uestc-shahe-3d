import {groundY} from './ground-contact.js';
import {grid} from './north-grid.js';
import {hospital,gateParts} from './east-campus-plan.js';
import {crest} from './survey-props.js';
import {streetParts} from './street-mesh.js';

// 01 / 44 s. Looking along the side of Building 2, pedestrian readers
// under the blue shelter are left of the closed vehicle lane.
export function checkpoint(k,art){
 const {readers,shelter,booth,canopy,sorting}=gateParts;
 streetParts(k.scene,'reader',readers);
 streetParts(k.scene,'sorting',[{...sorting,base:groundY(...sorting.center)-.01}]);
 for(const [name,f] of Object.entries({shelter,booth,canopy}))streetParts(k.scene,name,[f]);
 const f=hospital,q=k.draw(f),inox='#bfc6c5',steel='#768184',trim='#384448';
 for(const x of [-1.895,-.605]){
   for(const s of [-1,1]){
     q(x+s*.257,.145,.701,.47,.563,.041,'#8fb5bd',k.clear);
     q(x+s*.257,.145,.97,.47,.031,.045,steel);
     q(x+s*.257,.17,.76,.394,.049,.015,'#f0e9c7');
     q(x+s*.475,.15,.697,.043,.621,.082,inox)
   }
 }
 // Folded shelter desk and a shallow notice board beside the cabin.
 const t=k.draw(shelter);
 t(0,-.64,.404,1.785,.737,.583,'#7a7e83');
 t(0,-.64,.788,1.814,.055,.648,'#eceae4');
 t(.314,-.62,1.089,.584,.363,.041,trim);
 t(.314,-.633,.899,.042,.224,.036,steel);
 t(.314,-.533,1.089,.501,.306,.016,'#536e75',k.glass);
 crest(art,canopy,-.842,1.463,2.38,.197);
 art.sign(canopy,.186,1.464,2.378,1.754,.186,'电 子 科 技 大 学','#f3f6fb',undefined,138);
 // Rolled side flaps, tied to the uprights in the daylight shot.
 const awning=k.draw(canopy);
 for(const s of [-1,1]){
   awning(1.335,s*1.134,1.761,.103,.872,.329,'#577fad');
   awning(1.335,s*1.134,1.567,.127,.086,.364,'#2e5791')
 }
 k.rod(canopy,[1.339,-1.265,1.364],[1.339,1.265,1.364],.132,'#3b67a5');
 art.sign(shelter,0,1.117,2.379,2.04,.187,'电子科技大学','#f8f7f2',undefined,133);
 art.sign(booth,.465,1.081,1.593,.607,.296,'值 班 室','#fff','#305f8c',156);
 // The rolling lattice only spans the motor lane. Its leaves meet the
 // post to the right of the last pedestrian gate.
 const dx=4.272/10;
 for(let i=0;i<=10;i++){
   const x=.357+i*dx;
   for(const s of [-1,1]){
     q(x,s*.104,.856,.049,1.361,.049,inox);
     if(i<10)for(const j of [-1,1])k.rod(f,
       [x,s*(.117+j*.021),.84+.593*j],[x+dx,s*(.117+j*.021),.84-.593*j],.041,s*j>0?steel:inox)
   }
   q(x,0,1.522,.09,.055,.261,inox);
   q(x,0,.214,.111,.077,.302,steel);
   for(const z of [-.141,.141])k.rod(f,[x,z-.026,.128],[x,z+.026,.128],.172,trim,k.caps)
 }
 q(4.926,0,.848,.522,1.611,.45,'#a2abab');
 q(4.926,.247,1.172,.446,.484,.061,trim);
 q(4.926,.288,1.171,.321,.061,.026,'#ed5948',k.neon);
 q(4.926,.243,.561,.422,.271,.051,'#bec4c2');
 for(let j=0;j<4;j++)q(4.926,.274,.507+j*.038,.282,.014,.011,steel);
 q(4.926,0,1.665,.58,.083,.491,trim);
}

// 04–05, reverse views along the third teaching block. The low roofs
// sit very close to the pressed white panels. Give them distinct eaves,
// piers, ventilation grilles, gutters and nearly continuous shade.
export function laneEdge(k){
 // Long arching leaves below the tree canopies along the fence
 // and the short return of the red wall by the hospital.
 const plants=[];
 function row(u,v,d,i){
   const f=grid(u,v,i*2.399963);
   plants.push({...f,base:groundY(...f.center)-.013,width:d,depth:d})
 }
 for(let i=0;i<27;i++)row(277.386+.312*Math.cos(2.324*i),-236.158-i*.352,.93+.13*Math.sin(i*19),i);
 for(let i=0;i<20;i++){
   const v=-25.68-i*5.971+.77*Math.sin(i*12.931);
   for(const s of [-1,1])for(let j=0;j<(k.low?1:3);j++)
     row(345.084+.063*Math.cos(j*3+i),v+s*(.39+j*.447),.9+.164*Math.cos(i+j*3),i+j+s)
 }
 streetParts(k.scene,'sedge',plants,false);
 const {draw,bars,stone}=k;
 for(const [i,[v,w,depth,height,gap]] of [
   [-23.5,14.72,4.21,3.68,2.93],[-40,16.6,6.51,3.24,2.62],
   [-60.6,21.86,5.1,3.47,2.18],[-80.46,15.23,6.62,3.83,2.99],
   [-98.56,18.13,6.29,3.31,2.56],[-116.47,14.49,5.42,3.77,2.29],
   [-135.13,19.61,6.87,3.47,2.15],[-155.16,12.35,4.96,4.27,3.713]
 ].entries()){
   const f=grid(346+gap,v,-Math.PI/2),q=draw(f);
   const wall=i%2?'#d5d4cc':'#bfbdac',edge=i%3?'#818580':'#72808a';
   q(0,-depth/2,height/2,w,height,depth,wall,stone);
   q(0,-depth*.5,height+.061,w+.254,.147,depth+1.13,edge);
   q(0,.486,height-.057,w+.307,.153,.177,'#d3d3cb');
   q(0,.461,height-.162,w+.367,.081,.099,'#5e605d');
   const n=Math.round(w/3.52);
   for(let j=0;j<n;j++){
     const x=w*((j+.5)/n-.5);
     if((i+j)%4!==0){
       q(x,.025,height-.758,2.223,.765,.092,'#465352',k.glass);
       q(x,.104,height-1.15,2.331,.067,.212,'#e6e6dc');
       for(let m=-2;m<=2;m++)q(x+m*.542,.093,height-.766,.044,.743,.074,'#d4d7d2',bars)
     }else{
       q(x,.175,height-.831,.956,.527,.347,'#bdbeb5',bars);
       for(let m=-2;m<=2;m++)q(x,.359,height-.831+m*.082,.724,.038,.038,'#777e7c',k.fine)
     }
     q(x+w/(2*n),.048,height/2,.137,height,.136,'#e6e5dc',bars)
   }
   for(const x of [-w*.473,w*.473]){
     k.rod(f,[x,.148,.16],[x,.148,height-.475],.093,'#abb1ae');
     k.rod(f,[x,.148,height-.475],[x,.492,height-.12],.093,'#abb1ae')
   }
 }
 // Recessed windows of the light-coloured service block visible through
 // the branches. No new doors or walkable routes beyond the campus.
 for(const [v,h,w] of [[-42,7.26,34.6],[-81,5.84,31.4],[-127,7.66,37.3]]){
   const q=draw(grid(361,v,-Math.PI/2));
   q(0,-5,h*.5,w,h,10,'#c7c3b7',stone);
   q(0,-5,h+.091,w+.456,.183,10.72,'#7d847e');
   for(let x=-w*.5+2;x<w*.5-1;x+=3.83){
     q(x,.035,h-1.62,2.74,1.574,.095,'#616d70',k.glass);
     for(const d of [-.47,.47])q(x+d,.097,h-1.621,.05,1.593,.041,'#cacbc0',bars)
   }
 }
}
