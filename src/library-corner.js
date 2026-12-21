import {south,places,height} from './places.js';
import {tower,alumni} from './south-layout.js';

const {face}=south;
const frame='#c3c7c4',reveal='#474c50',concrete='#c0b6a2',cream='#e1d3b7',aluminium='#afbab8';
const both=[-1,1];

// The end of the book stack seen from the lecture hall road. The twelve
// short tiers on this elevation are not twelve full teaching-storey heights.
function stacks(kit){
 const {draw,stone,panes,clear,put,tiny}=kit,q=draw(tower);
 const h=height(places.A62.b);
 q(0,.049,h/2,13.844,h,.311,cream);
 q(0,.202,.28,13.88,.556,.181,concrete,stone);
 for(let i=0;i<12;i++){
   const y=1.83+i*2.622;
   q(0,.216,y+1.296,13.875,.028,.045,'#a39882');
   q(.16,.231,y,2.61,1.606,.107,reveal);
   q(.16,.294,y,2.51,1.49,.06,i===0?'#929b95':['#455460','#465760','#485860'][i%3],panes);
   for(const s of both){
     q(.16+s*.435,.34,y,.043,1.52,.04,frame);
     q(.16+s*1.267,.359,y,.051,1.578,.053,frame);
   }
   q(.16,.328,y-.802,2.599,.067,.228,frame);
   for(let j=0;j<15;j++)q(.16+(j-7)*.17,.455,y-.59,.018,.437,.022,frame,tiny);
   q(.16,.455,y-.367,2.512,.031,.039,frame)
 }
 for(let j=0;j<8;j++)q(.16+(j-3.5)*.316,.237,h-2.005,.145,.716,.069,reveal);
 put('library',tower,4.178,.28,h-6.082,1.901,7.566);
 for(const s of both){
   q(s*6.689,.112,h/2,.157,h,.349,'#bfb69f');
   q(s*6.66,.111,h+.274,.225,.486,.288,concrete)
 }
 q(0,.047,h+.136,14.091,.311,.621,'#c3b99f');
 q(0,.079,h+.388,14.275,.146,.819,'#aca698');
 // The building's long flank facing the south gate has deeper reveals and
 // a continuous louvred head, visibly different from the end wall.
 const side=face(-158.34,25.027),w=22.276,p=draw(side);
 p(0,.016,h/2,w,h,.34,'#c2b9a9');
 for(const x of [-10.8,-5.4,0,5.4,10.8])p(x,.46,h/2,.316,h,.799,cream);
 for(let j=0;j<4;j++){
   const x=(j-1.5)*5.4;
   p(x,.263,h-1.594,5.143,1.428,.143,'#3c4447');
   for(let k=0;k<25;k++)p(x+(k-12)*.203,.42,h-1.59,.05,1.478,.21,concrete);
   for(let i=0;i<6;i++){
     const y=2.4+i*5.179;
     p(x,.202,y,5.14,2.768,.127,reveal);
     p(x,.268,y,5.02,2.643,.097,'#4c5d67',panes);
     for(let k=-2;k<=2;k++)p(x+k*.94,.41,y,.083,2.664,.22,frame);
     for(const s of both)p(x+s*1.427,.662,y,.094,2.767,.408,cream);
     p(x,.342,y+.759,5.06,.073,.074,frame);
     p(x,.474,y-1.405,5.164,.179,.812,cream)
   }
   p(x,.491,h-2.392,5.311,.202,.77,cream)
 }
 p(0,.323,h+.216,w+.22,.425,1.105,'#b5b09e');
 p(0,.318,h+.513,w+.341,.099,1.276,'#aaa18d');
 // Roof pavilion with open steel corners, two rows of panes and a broad cap.
 q(.34,-7.36,h+.938,6.809,1.986,7.279,'#a5a499');
 q(.34,-7.36,h+1.982,7.98,.313,8.423,concrete);
 q(.34,-7.36,h+5.545,8.073,.501,8.508,'#bdb9ab');
 for(const s of both)for(const dir of [0,1]){
   const az=dir?Math.PI/2:0;
   const f=face(-154.65+s*(dir?3.97:0),17.66+s*(dir?0:3.661),az);
   const g=draw(f),w=dir?7.363:7.948;
   g(0,0,h+3.71,w,3.25,.054,'#78a1b4',clear);
   for(let k=-3;k<=3;k++)g(w*k/6,0,h+3.723,.106,3.34,.131,'#666e71');
   for(const y of [2.138,3.688,5.271])g(0,0,h+y,w,.11,.142,'#666e71')
 }
}

function alumniFront({draw,put,panes,block,stone,tiny,hitBox}){
 const q=draw(alumni),width=25.969,h=height(places.A66.b);
 q(0,.032,h*.5,width,h,.326,'#d0c5ae');
 q(0,.254,h-.54,width+.48,1.23,.861,'#d6cbb6');
 q(0,.463,h-1.17,width+.622,.188,1.209,concrete);
 q(0,.137,h+.269,width+.371,.52,.678,cream);
 for(let k=0;k<7;k++){
   const x=(k-3)*3.648;
   for(const j of [1,2,3]){
     const y=1.649+j*3.578;
     q(x,.211,y,3.588,2.591,.178,reveal);
     q(x,.319,y-.217,3.431,1.713,.107,j===1?'#38444a':'#506069',panes);
     q(x,.406,y-.218,3.445,.064,.071,frame);
     for(let i=-2;i<=2;i++)q(x+i*.665,.442,y-.217,.069,1.745,.103,frame);
     q(x,.53,y+.779,3.593,.13,.524,concrete);
     for(let i=-2;i<=2;i++)q(x+i*.687,.413,y+1.053,.055,.479,.153,frame);
     if(j>1&&(k+j)%2){
       q(x-1.16,.582,y-1.506,.739,.63,.313,'#b6b5a9');
       q(x-1.24,.743,y-1.502,.459,.471,.025,'#777b78');
       for(let i=-3;i<=3;i++)q(x-1.24,.763,y-1.506+i*.059,.464,.02,.024,frame,tiny)
     }
   }
   q(x-1.82,.494,9.001,.221,11.625,.531,'#c6bda9');
   q(x,.316,1.687,3.599,3.287,.192,'#223741',panes);
   q(x-1.799,.493,1.694,.191,3.31,.319,concrete);
   for(const s of both)q(x+s*.589,.436,1.636,.049,3.194,.042,'#888e8c')
 }
 for(const y of [6.683,10.257,13.836])q(0,.645,y,width,.16,.639,'#c8bfa9');
 q(.072,.945,7.358,11.845,1.33,.229,'#374047');
 put('alumni',alumni,.072,1.077,7.358,11.76,1.263);
 // Glazed ground-floor strip and the canopy that turns the corner.
 q(0,2.138,3.281,25.966,.411,4.224,'#948b7c');
 q(0,4.091,3.31,26.083,.439,.386,concrete,stone);
 for(let i=0;i<6;i++)q(-12.672+i*5.089,3.863,1.574,.255,3.126,.352,'#bcb7a6',block);
 q(-13.791,-1.388,3.272,2.975,.412,10.36,'#aa9f87');
 q(-15.279,-1.388,3.294,.27,.443,10.453,'#b4ab96',stone);
 q(-14.948,-6.107,1.576,.301,3.129,.352,'#bcb7a6',block);
 for(const s of both){
   q(-7.166+s*1.26,.576,1.547,.079,2.896,.108,frame);
   q(-7.166+s*.113,.591,1.297,.038,.606,.114,aluminium)
 }
 q(-7.166,.555,1.16,3.511,.094,.04,'#206093');
 hitBox('A66',alumni.at(0,2.14),alumni.az,25.96,.4,4.21,3.28)
}

export function libraryCorner(kit){
 stacks(kit);alumniFront(kit)
}
