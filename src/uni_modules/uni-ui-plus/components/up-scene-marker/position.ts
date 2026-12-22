import type { SceneMarker, SceneMarkerSize } from './types'

function validSize(size: SceneMarkerSize) {
  return Number.isFinite(size.width) && Number.isFinite(size.height) && size.width > 0 && size.height > 0
}

export function markerPosition(marker: SceneMarker, image?: SceneMarkerSize, viewport?: SceneMarkerSize) {
  const { x, y } = marker
  if (!Number.isFinite(x) || !Number.isFinite(y) || x < 0 || x > 1 || y < 0 || y > 1) {
    return
  }
  if (!image && !viewport) {
    return { x, y }
  }
  if (!image || !viewport || !validSize(image) || !validSize(viewport)) {
    return
  }

  const scale = Math.min(viewport.width / image.width, viewport.height / image.height)
  const width = image.width * scale
  const height = image.height * scale
  return {
    x: (width * x + (viewport.width - width) / 2) / viewport.width,
    y: (height * y + (viewport.height - height) / 2) / viewport.height
  }
}
