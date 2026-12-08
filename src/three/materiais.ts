import * as THREE from 'three';

export type Uniforme = { value: number };

/** Faz o material se desfazer em grãos conforme `uniforme` vai de 0 a 1. */
export function dissolvivel<T extends THREE.Material>(material: T, uniforme: Uniforme): T {
  material.onBeforeCompile = (s) => {
    s.uniforms.uSome = uniforme;
    s.vertexShader = 'varying vec3 vLocal;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLocal = position;');
    s.fragmentShader =
      `uniform float uSome;
       varying vec3 vLocal;
       float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
       float ruido(vec3 p){
         vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
         return mix(mix(mix(h3(i), h3(i+vec3(1,0,0)), f.x), mix(h3(i+vec3(0,1,0)), h3(i+vec3(1,1,0)), f.x), f.y),
                    mix(mix(h3(i+vec3(0,0,1)), h3(i+vec3(1,0,1)), f.x), mix(h3(i+vec3(0,1,1)), h3(i+vec3(1,1,1)), f.x), f.y), f.z);
       }
      ` +
      s.fragmentShader
        .replace('void main() {', 'void main() {\n  float grao = ruido(vLocal * 9.0);\n  if (grao < uSome) discard;')
        .replace(
          '#include <dithering_fragment>',
          '#include <dithering_fragment>\n  gl_FragColor.rgb += vec3(1.0, 0.55, 0.4) * (1.0 - smoothstep(uSome, uSome + 0.09, grao)) * step(0.002, uSome);',
        );
  };
  return material;
}

export const suave = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
