import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { COLORS } from "../../art/tokens";

/**
 * Everything in the pub is built from primitives baked into one vertex-
 * coloured mesh plus one outline mesh, so a whole room or character costs
 * two draw calls however many parts it has.
 */

export const box = (w: number, h: number, d: number, r = 0.06) =>
  new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const cyl = (top: number, bottom: number, h: number, segments = 28) =>
  new THREE.CylinderGeometry(top, bottom, h, segments);
export const ball = (r: number) => new THREE.SphereGeometry(r, 24, 16);
export const ring = (r: number, tube: number, arc = Math.PI * 2, segments = 32) =>
  new THREE.TorusGeometry(r, tube, 10, segments, arc);

type Vec3 = [number, number, number];

export interface PartOptions {
  rotate?: Vec3;
  scale?: Vec3;
  /** Give this part a dark outline. Only for things that matter. */
  outline?: boolean;
}

export interface Baked {
  body: THREE.BufferGeometry;
  outline: THREE.BufferGeometry | null;
}

export class Kit {
  private parts: THREE.BufferGeometry[] = [];
  private outlined: THREE.BufferGeometry[] = [];

  add(
    geometry: THREE.BufferGeometry,
    colour: string,
    x: number,
    y: number,
    z: number,
    { rotate = [0, 0, 0], scale = [1, 1, 1], outline = false }: PartOptions = {},
  ): this {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    g.deleteAttribute("uv");
    g.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(x, y, z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotate)),
        new THREE.Vector3(...scale),
      ),
    );
    if (outline) this.outlined.push(g.clone());

    const c = new THREE.Color(colour);
    const count = g.getAttribute("position").count;
    const colours = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(colours, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    this.parts.push(g);
    geometry.dispose();
    return this;
  }

  bake(): Baked {
    return {
      body: mergeGeometries(this.parts),
      outline: this.outlined.length > 0 ? mergeGeometries(this.outlined) : null,
    };
  }
}

const ramp = new THREE.DataTexture(new Uint8Array([120, 175, 225, 255]), 4, 1, THREE.RedFormat);
ramp.minFilter = THREE.LinearFilter;
ramp.magFilter = THREE.LinearFilter;
ramp.needsUpdate = true;

/** The one lit material in the room: soft four-step toon shading. */
export const toonMaterial = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });

/** Pushes back faces out along their normals to draw a plum outline. */
export const outlineMaterial = new THREE.ShaderMaterial({
  side: THREE.BackSide,
  uniforms: { width: { value: 0.022 }, colour: { value: new THREE.Color(COLORS.ink) } },
  vertexShader: `
    uniform float width;
    void main() {
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      p.xyz += normalize(normalMatrix * normal) * width;
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: `
    uniform vec3 colour;
    void main() {
      gl_FragColor = vec4(colour, 1.0);
      #include <colorspace_fragment>
    }`,
});

/** Draws a flat, unlit canvas texture (telly, sign, window). */
export function paint(
  width: number,
  height: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext("2d");
  if (g) draw(g, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
