/**
 * MediaPipe PoseLandmarker Wrapper
 *
 * Uses @mediapipe/tasks-vision Tasks API.
 * Runs in single-threaded WASM mode — no SharedArrayBuffer / COOP-COEP headers required.
 * Model (~3 MB) and WASM runtime are loaded from CDN on first use.
 */
import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

const WASM_CDN =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";

/**
 * Initialise the MediaPipe PoseLandmarker.
 * Downloads WASM runtime + model weights on first call (~6 MB total).
 *
 * @returns {Promise<PoseLandmarker>}
 * @throws If WASM or model download fails (network error, CORS, etc.)
 */
export async function initPoseDetector() {
  const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

  const poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_URL,
      delegate: "GPU",
    },
    runningMode: "VIDEO",
    numPoses: 1,
  });

  return poseLandmarker;
}

/**
 * Detect pose landmarks from a single video frame.
 *
 * @param {PoseLandmarker} poseLandmarker - Initialised detector
 * @param {HTMLVideoElement} videoElement  - Live camera feed
 * @param {number} timestamp              - Monotonic timestamp (e.g. rAF ts)
 * @returns {Array<{x:number,y:number,z:number,visibility:number}>|null}
 *          33 normalised landmarks or null when no person is detected
 */
export function detectPose(poseLandmarker, videoElement, timestamp) {
  if (!poseLandmarker || !videoElement || videoElement.readyState < 2) {
    return null;
  }

  try {
    const result = poseLandmarker.detectForVideo(videoElement, timestamp);

    if (!result || !result.landmarks || result.landmarks.length === 0) {
      return null;
    }

    // Return the first (and only) person's landmarks
    return result.landmarks[0];
  } catch {
    // Swallow transient detection errors (e.g. frame timing issues)
    return null;
  }
}

/**
 * Dispose of the PoseLandmarker and free GPU / WASM resources.
 * @param {PoseLandmarker} poseLandmarker
 */
export function disposePoseDetector(poseLandmarker) {
  try {
    if (poseLandmarker) {
      poseLandmarker.close();
    }
  } catch {
    // Already disposed or never initialised — safe to ignore
  }
}
