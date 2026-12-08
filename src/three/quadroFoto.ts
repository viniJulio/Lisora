import * as THREE from 'three';
import { dissolvivel, type Uniforme } from './materiais';

/** Altura de cada quadro na vitrine, em unidades da cena. */
export const ALTURA = 2.6;
const BORDA = 0.07;
const RAIO = 0.14;

function retangulo(l: number, a: number, r: number) {
  const x = -l / 2;
  const y = -a / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + l - r, y);
  s.quadraticCurveTo(x + l, y, x + l, y + r);
  s.lineTo(x + l, y + a - r);
  s.quadraticCurveTo(x + l, y + a, x + l - r, y + a);
  s.lineTo(x + r, y + a);
  s.quadraticCurveTo(x, y + a, x, y + a - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** Foto de uma peça numa moldura com volume, em metal rosé. */
export function criarQuadro(some: Uniforme) {
  const grupo = new THREE.Group();
  const metal = dissolvivel(new THREE.MeshPhysicalMaterial({ color: '#d9a08a', metalness: 1, roughness: 0.28 }), some);
  // a foto não recebe luz nem ajuste de tom: as cores da peça ficam fiéis
  const imagem = dissolvivel(new THREE.MeshBasicMaterial({ color: '#3a2c33', toneMapped: false }), some);
  const moldura = new THREE.Mesh<THREE.BufferGeometry>(new THREE.BufferGeometry(), metal);
  const tela = new THREE.Mesh<THREE.BufferGeometry>(new THREE.BufferGeometry(), imagem);
  grupo.add(moldura, tela);
  let textura: THREE.Texture | null = null;
  let pedido = false;

  const montar = (proporcao: number) => {
    const l = ALTURA * proporcao;
    moldura.geometry.dispose();
    tela.geometry.dispose();
    moldura.geometry = new THREE.ExtrudeGeometry(retangulo(l + BORDA * 2, ALTURA + BORDA * 2, RAIO + BORDA), {
      depth: 0.08, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3, curveSegments: 10,
    });
    moldura.geometry.translate(0, 0, -0.1);
    const face = new THREE.ShapeGeometry(retangulo(l, ALTURA, RAIO), 10);
    const pos = face.getAttribute('position');
    const uv = face.getAttribute('uv') as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / l + 0.5, pos.getY(i) / ALTURA + 0.5);
    face.translate(0, 0, 0.004);
    tela.geometry = face;
  };
  montar(0.75);

  return {
    grupo,
    carregar(url: string) {
      if (pedido) return;
      pedido = true;
      new THREE.TextureLoader().load(url, (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        textura = t;
        const img = t.image as HTMLImageElement;
        montar(img.width / img.height);
        imagem.map = t;
        imagem.color.set('#ffffff');
        imagem.needsUpdate = true;
      });
    },
    descartar() {
      textura?.dispose();
      moldura.geometry.dispose();
      tela.geometry.dispose();
      metal.dispose();
      imagem.dispose();
    },
  };
}
