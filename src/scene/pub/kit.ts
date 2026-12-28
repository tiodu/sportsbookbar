import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Everything in the pub is built from primitives baked into one vertex-
 * coloured mesh, so a whole room or person costs one draw call however many
 * parts it has. A shared material makes it look brushed on.
 */

export const box = (w: number, h: number, d: number, r = 0) =>
  r > 0
    ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))
    : new THREE.BoxGeometry(w, h, d);
export const cyl = (top: number, bottom: number, h: number, segments = 24) =>
  new THREE.CylinderGeometry(top, bottom, h, segments);
export const ball = (r: number) => new THREE.SphereGeometry(r, 20, 14);
export const ring = (r: number, tube: number, arc = Math.PI * 2, segments = 32) =>
  new THREE.TorusGeometry(r, tube, 8, segments, arc);

export type Vec3 = readonly [number, number, number];

export interface PartOptions {
  rotate?: Vec3;
  scale?: Vec3;
  /** 0 is matte paint, 1 is polished brass. */
  gloss?: number;
}

const UP = new THREE.Vector3(0, 1, 0);

export class Kit {
  private parts: THREE.BufferGeometry[] = [];

  private push(source: THREE.BufferGeometry, colour: string, matrix: THREE.Matrix4, gloss: number) {
    const g = source.index ? source.toNonIndexed() : source.clone();
    source.dispose();
    g.deleteAttribute("uv");
    g.applyMatrix4(matrix);
    const count = g.getAttribute("position").count;
    const c = new THREE.Color(colour);
    const colours = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) c.toArray(colours, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(colours, 3));
    g.setAttribute("gloss", new THREE.BufferAttribute(new Float32Array(count).fill(gloss), 1));
    this.parts.push(g);
  }

  add(
    geometry: THREE.BufferGeometry,
    colour: string,
    x: number,
    y: number,
    z: number,
    { rotate = [0, 0, 0], scale = [1, 1, 1], gloss = 0 }: PartOptions = {},
  ): this {
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotate)),
      new THREE.Vector3(...scale),
    );
    this.push(geometry, colour, matrix, gloss);
    return this;
  }

  /** A tapered limb from `a` to `b`, rounded at both ends. */
  limb(a: Vec3, b: Vec3, ra: number, rb: number, colour: string, gloss = 0): this {
    const from = new THREE.Vector3(...a);
    const along = new THREE.Vector3(...b).sub(from);
    const matrix = new THREE.Matrix4().compose(
      from.clone().addScaledVector(along, 0.5),
      new THREE.Quaternion().setFromUnitVectors(UP, along.clone().normalize()),
      new THREE.Vector3(1, 1, 1),
    );
    this.push(cyl(rb, ra, along.length(), 14), colour, matrix, gloss);
    this.add(ball(ra), colour, ...a, { gloss });
    this.add(ball(rb), colour, ...b, { gloss });
    return this;
  }

  bake(): THREE.BufferGeometry {
    return mergeGeometries(this.parts);
  }
}

/**
 * The one lit material. Strokes come from noise in the mesh's own space, so
 * they stay put on people as they move.
 */
export const paintMaterial = new THREE.MeshStandardMaterial({ vertexColors: true });
paintMaterial.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace("#include <common>", "#include <common>\nattribute float gloss;\nvarying float vGloss;\nvarying vec3 vPaint;")
    .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGloss = gloss;\nvPaint = position;");
  shader.fragmentShader = shader.fragmentShader
    .replace(
      "#include <common>",
      `#include <common>
      varying float vGloss;
      varying vec3 vPaint;
      float dab(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.5); }
      float brush(vec3 p) {
        vec3 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(dab(i), dab(i + vec3(1, 0, 0)), f.x), mix(dab(i + vec3(0, 1, 0)), dab(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(dab(i + vec3(0, 0, 1)), dab(i + vec3(1, 0, 1)), f.x), mix(dab(i + vec3(0, 1, 1)), dab(i + vec3(1)), f.x), f.y),
          f.z);
      }`,
    )
    .replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      float stroke = brush(vPaint * vec3(5.0, 19.0, 7.0)) * 0.6 + brush(vPaint * 2.3 + 7.0) * 0.4;
      diffuseColor.rgb *= 0.7 + 0.6 * stroke;`,
    )
    .replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(0.95, 0.3, vGloss);")
    .replace("#include <metalnessmap_fragment>", "float metalnessFactor = 0.35 * step(0.9, vGloss);")
    .replace(
      "#include <normal_fragment_maps>",
      `#include <normal_fragment_maps>
      normal = normalize(normal + 0.3 * (1.0 - 0.7 * vGloss) *
        (vec3(brush(vPaint * 9.0), brush(vPaint * 9.0 + 11.0), brush(vPaint * 9.0 + 23.0)) - 0.5));`,
    );
};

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
