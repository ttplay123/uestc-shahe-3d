import {ShaderMaterial} from 'three';

// At eye level there are only a few centimetres between the lens and a
// door, yet a grille can still be visible across the entire campus.
// Match Three's logarithmic depth in every custom shader, including
// transparent contacts. The built-in materials include these chunks.
// Wrapping main also covers shaders with an early return.
function wrap(code,kind,tail){
 const body=code.replace(/\bvoid\s+main\s*\(/,'void campusPass(');
 if(body===code)throw Error('Missing '+kind+' shader entry point');
 return `
  #include <logdepthbuf_pars_${kind}>
  ${body}
  void main(){
    campusPass();
    ${tail}
  }`
}

export function viewMaterial({vertexShader,fragmentShader,...options}){
 return new ShaderMaterial({
   ...options,
   // The small unlit shaders do not otherwise need the whole common
   // chunk just to check projectionMatrix[2][3].
   vertexShader:wrap(vertexShader,'vertex',`
    #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
      vFragDepth = 1.0 + gl_Position.w;
      vIsPerspective = float(projectionMatrix[2][3] == -1.0);
    #endif`),
   fragmentShader:wrap(fragmentShader,'fragment','#include <logdepthbuf_fragment>')
 })
}
