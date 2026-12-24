// Cross sections in metres, shared by the mesh and the wheel solver.
// x is signed distance into the verge. The below-grade skirt closes
// the angle between adjoining paving slabs, it is never a tread.
export const sidewalkRise=.128,kerbRise=.152;
export const kerb=[[-.017,-.014],[-.017,.124],[.012,kerbRise],[.148,kerbRise],[.174,.141],[.174,-.014]];
export const edgingHeight=.078,bankHeight=.054;
export const border=[[-.022,-.024],[-.022,.065],[-.009,edgingHeight],[.093,edgingHeight],[.107,.069],[.107,-.024]];
export function lip(section,d){
 if(d<section[1][0]||d>section[4][0])return 0;
 const i=d<section[2][0]?1:d>section[3][0]?3:2;
 const a=section[i],b=section[i+1];
 return a[1]+(b[1]-a[1])*((d-a[0])/(b[0]-a[0]))
}
