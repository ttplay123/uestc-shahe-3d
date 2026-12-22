import {st,stand,offset,span} from './north-grid.js';

// Dimensions in the same local metres used for the stand, its two
// neighbours and the survey. +s runs to the pool, +t to the campus wall.
export const flank=s=>10.28+.82*s;
export const laneLine=s=>18.1+.82*s;
export const laneWidth=6.15;
export const wallHedge=span(st(-8.7,15.81),st(35.75,55.67));
export const curbBins=[[16.72,25.81],[38.47,40.7],[81.63,42.22]];
export const outerWalk=[
 [-22.4,laneLine(-22.4)],[30.5,laneLine(30.5)],[32.8,44.57],[35.27,45.34],
 [37.9,45.65],[87,45.65],[89.23,45.16],[91.1,43.98],[93.1,42.07],
 [100.7,32.65],[107.5,24.25],[116.9,13.45]
].map(([s,t])=>st(s,t));
export const arcade={mouth:5.7,inner:11.92,outer:flank(5.7),left:19.1,right:22.1,end:21.86,glassEnd:76.9};
export const washDoors=[[8.7,10.65,'男厕'],[15.72,17.61,'女厕']];
export const turnWall=[
 [arcade.mouth,arcade.outer],[(arcade.end-flank(0))/.82,arcade.end],
 [arcade.left,arcade.end],[arcade.left,arcade.outer]
].map(([s,t])=>st(s,t));
export const shortRail=span(st(.42,flank(.42)),turnWall[0]);
export const noticeStrip=offset(shortRail,0,-1.862,Math.PI);
export const clubDoor=offset(stand,arcade.right,-16.57,-Math.PI/2);
// The barred window is closer to the turn. The room door is beyond it,
// opposite the last glazed bay on the way to the street.
export const roomDoor={...offset(stand,arcade.left,-19.3,Math.PI/2),atT:19.3,width:1.034};
export const doorGlass={start:14.3,end:19.94};
export const hall={near:40.25,far:90.2,inner:24,outer:41.35,door:84.5,endDoor:25.86,poolEndDoor:26.11,peak:9.69};
export const hallSide=span(st(hall.far,hall.outer),st(hall.near,hall.outer));
export const hallDoors=[
 {...offset(stand,hall.near,-hall.endDoor,-Math.PI/2),width:1.26},
 {...offset(stand,hall.door,-hall.outer,Math.PI),width:2.49},
 {...offset(stand,hall.far,-hall.poolEndDoor,Math.PI/2),width:1.26}
];
export const hallRing=[
 st(hall.far,hall.outer),st(hall.far,hall.inner),st(hall.near,hall.inner),st(hall.near,hall.outer),st(hall.far,hall.outer)
];
// The open notch at the club is an entrance, not a filled cadastral block.
export const standRing=[
 st(106,18.12),st(arcade.glassEnd,18.12),st(arcade.glassEnd,arcade.end),st(arcade.right,arcade.end),
 st(arcade.right,arcade.inner),st(arcade.mouth,arcade.inner),st(arcade.mouth,8.68),st(0,8.68),
 st(0,0),st(29.2,0),st(29.2,-4.7),st(39.42,-4.7),st(39.42,0),st(39.6,0),
 st(39.6,-2.58),st(66.4,-2.58),st(66.4,0),st(106,0),st(106,18.12)
];
