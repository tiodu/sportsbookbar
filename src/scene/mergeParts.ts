import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface Part {
  geometry: THREE.BufferGeometry;
  position?: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  /** Baked into vertex colours. The material must set `vertexColors`. */
  color?: string;
}

/**
 * Bakes parts into one geometry, so that any number of them costs a single
 * draw call. Only for things that never move relative to each other.
 */
export function mergeParts(parts: readonly Part[]): THREE.BufferGeometry {
  const baked = parts.map(({ geometry, position = [0, 0, 0], rotation = [0, 0, 0], color }) => {
    const matrix = new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(...rotation))
      .setPosition(...position);
    geometry.applyMatrix4(matrix);

    const { r, g, b } = new THREE.Color(color ?? "white");
    const colors = new Float32Array(geometry.getAttribute("position").count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([r, g, b], i);
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return geometry;
  });
  return mergeGeometries(baked);
}

/** Shifts a set of parts, e.g. to place one piece of furniture in the room. */
export function placeParts(
  parts: readonly Part[],
  [x, y, z]: readonly [number, number, number],
): Part[] {
  return parts.map((part) => {
    const [px, py, pz] = part.position ?? [0, 0, 0];
    return { ...part, position: [px + x, py + y, pz + z] };
  });
}
