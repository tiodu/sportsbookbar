import * as THREE from "three";
import { COLORS } from "../art/tokens";

/**
 * Shared surface materials, per the art-direction skill's lighting section.
 * One instance each: a second copy of the same look is a second draw call.
 */

/** All matte wood and plaster. Colour comes from vertex colours. */
export const WOOD = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.85,
  metalness: 0.05,
});

/** The one glossy wooden surface: "nothing is glossy except brass and the counter top". */
export const COUNTER_TOP = new THREE.MeshStandardMaterial({
  color: COLORS.mahogany,
  roughness: 0.25,
  metalness: 0.05,
});

export const BRASS = new THREE.MeshStandardMaterial({
  color: COLORS.brass,
  roughness: 0.35,
  metalness: 0.7,
});

// The skill only specifies architecture, so avatars get a plain matte
// default. Body colour comes per instance.
export const BLOB = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0 });
export const BLOB_EYES = new THREE.MeshStandardMaterial({ color: COLORS.void, roughness: 0.4 });
