import { useLayoutEffect, useRef } from "react";
import type { RefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

// Breathing room beyond the room's exact projected bounds, so its edges
// don't touch the edge of the screen.
const FIT_MARGIN = 1.08;

interface RoomBounds {
  /** Extent across the camera's right and up axes, in world units. */
  width: number;
  height: number;
  /** Where the camera must sit for those bounds to be centred in frame. */
  cameraPosition: THREE.Vector3;
}

interface CameraFitProps {
  /** Ref to the group containing the room's fixed content — floor,
   * walls, counter, tables, screen. NPCs and the player are
   * deliberately excluded: they move, and shouldn't perturb the fit. */
  contentRef: RefObject<THREE.Group>;
}

/**
 * Fits the fixed orthographic camera to the room's static content, so
 * nothing is ever cropped and the room sits in the middle of the frame
 * whatever the viewport's aspect ratio. The zoom has no lower limit: a
 * small screen gets a small room, never a cropped one.
 *
 * The content is measured once, in the camera's own fixed right/up axes.
 * Only the zoom is recomputed on resize, reusing r3f's existing resize
 * handling via useThree's reactive size rather than a new resize listener.
 */
export function CameraFit({ contentRef }: CameraFitProps) {
  const camera = useThree((state) => state.camera) as THREE.OrthographicCamera;
  const size = useThree((state) => state.size);
  const boundsRef = useRef<RoomBounds | null>(null);

  // Project the 8 corners of the room's bounding box into camera space
  // (right = local x, up = local y).
  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    content.updateMatrixWorld(true);
    camera.updateMatrixWorld(true);
    const viewMatrix = camera.matrixWorld.clone().invert();

    const box = new THREE.Box3().setFromObject(content);
    const projected = new THREE.Box3();
    const corner = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      corner
        .set(
          i & 1 ? box.max.x : box.min.x,
          i & 2 ? box.max.y : box.min.y,
          i & 4 ? box.max.z : box.min.z,
        )
        .applyMatrix4(viewMatrix);
      projected.expandByPoint(corner);
    }

    // Slide the camera within its own view plane. Its angle and its depth
    // from the room, and so the fog, stay as they were.
    const centre = projected.getCenter(new THREE.Vector3()).setZ(0);
    boundsRef.current = {
      width: projected.max.x - projected.min.x,
      height: projected.max.y - projected.min.y,
      cameraPosition: centre.applyMatrix4(camera.matrixWorld),
    };
  }, [camera, contentRef]);

  useLayoutEffect(() => {
    const bounds = boundsRef.current;
    if (!bounds) return;

    // The tighter of the two per-axis fits wins, so both dimensions are
    // guaranteed to fit — the other axis just gets slack (letterboxing).
    camera.position.copy(bounds.cameraPosition);
    camera.zoom =
      Math.min(size.width / bounds.width, size.height / bounds.height) / FIT_MARGIN;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  }, [camera, size]);

  return null;
}
