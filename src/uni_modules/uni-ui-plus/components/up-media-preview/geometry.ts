import type { SceneMarkerSize } from '../up-scene-marker/types.ts'

export function previewIndex(index: number, count: number) {
  return Math.max(0, Math.min(Number.isFinite(index) ? Math.trunc(index) : 0, count - 1))
}

// WeChat's native menu remains above custom views, so keep the toolbar below it.
export function previewTopInset(menuBottom?: number, statusBarHeight?: number) {
  const status = Number.isFinite(statusBarHeight) && statusBarHeight! >= 0 ? statusBarHeight! : 24
  return Number.isFinite(menuBottom) && menuBottom! > status ? menuBottom! : status + 44
}

export function previewFrame(media?: SceneMarkerSize, viewport?: SceneMarkerSize) {
  if (!media || !viewport || [media.width, media.height, viewport.width, viewport.height].some((n) => !Number.isFinite(n) || n <= 0)) {
    return
  }
  const factor = Math.min(viewport.width / media.width, viewport.height / media.height)
  return { height: media.height * factor, width: media.width * factor }
}

export function previewSwipe(x: number, y: number, duration: number) {
  if (duration > 550 || Math.abs(x) < 44 || Math.abs(x) <= Math.abs(y) * 1.4) {
    return 0
  }
  return x < 0 ? 1 : -1
}
