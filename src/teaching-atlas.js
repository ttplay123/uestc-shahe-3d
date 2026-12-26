// Four non-overlapping rectangles of one static, linear light field.
// Nine samples per metre, padded well past every occupied edge.
export const fieldScale=9,fieldWidth=2048,fieldHeight=1536;
export const probeBase=.169,probeStep=.451,probeOffset=5.14;
export function fieldOrigin(s){
 if(s.id==='A51')return [-113,-83,0,0];
 if(s.id==='A47')return [140,-50,0,881];
 return [134,28,s.layer?1352:654,881]
}
