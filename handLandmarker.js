// Loads and releases the MediaPipe Hand Landmarker. The WASM runtime is served by this app.
// Relative paths are used because this package version does not export its wasm folder.
import wasmLoaderPath from './node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js?url'
import wasmBinaryPath from './node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm?url'

// Google's official model (about 8 MB), downloaded by the browser on first use
export const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'

let modelBytes = null
let instance = null

async function loadModel() {
  if (modelBytes) return modelBytes
  const response = await fetch(MODEL_URL, { signal: AbortSignal.timeout(45000) })
  if (!response.ok) throw new Error(`Model download failed with status ${response.status}`)
  modelBytes = new Uint8Array(await response.arrayBuffer())
  return modelBytes
}

async function create() {
  const { HandLandmarker } = await import('@mediapipe/tasks-vision')
  const model = await loadModel()
  const build = (delegate) =>
    HandLandmarker.createFromOptions(
      { wasmLoaderPath, wasmBinaryPath },
      {
        baseOptions: { modelAssetBuffer: model.slice(), delegate },
        runningMode: 'VIDEO',
        numHands: 2,
      },
    )

  try {
    return await build('GPU')
  } catch {
    return build('CPU')
  }
}

// Every caller shares one instance, so there is never more than one
export function getHandLandmarker() {
  if (!instance) {
    const pending = create()
    instance = pending
    pending.catch(() => {
      if (instance === pending) instance = null
    })
  }
  return instance
}

export function releaseHandLandmarker() {
  const pending = instance
  instance = null
  pending?.then((landmarker) => landmarker.close()).catch(() => {})
}
