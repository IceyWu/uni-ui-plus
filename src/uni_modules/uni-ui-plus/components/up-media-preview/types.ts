import type { ExtractPropTypes, PropType } from 'vue'
import { baseProps } from '../../common/props.ts'
import type { SceneMarker, SceneMarkerSize, SceneMarkerTheme } from '../up-scene-marker/types.ts'

interface PreviewBase {
  id: string
  src: string
  title?: string
}

interface PreviewPhotoBase extends PreviewBase {
  size?: SceneMarkerSize
  markers?: readonly SceneMarker[]
}

export type MediaPreviewItem =
  | (PreviewPhotoBase & { type: 'image' })
  | (PreviewBase & { type: 'video'; poster?: string })
  | (PreviewPhotoBase & { type: 'live'; videoSrc: string })

export const mediaPreviewProps = {
  ...baseProps,
  modelValue: Boolean,
  items: { type: Array as PropType<readonly MediaPreviewItem[]>, required: true },
  index: { type: Number, default: 0 },
  markerTheme: { type: String as PropType<SceneMarkerTheme>, default: 'dark' }
} as const

export type MediaPreviewProps = ExtractPropTypes<typeof mediaPreviewProps>
