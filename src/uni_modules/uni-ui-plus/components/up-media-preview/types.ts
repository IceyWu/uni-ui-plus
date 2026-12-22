import type { ExtractPropTypes, PropType } from 'vue'
import { baseProps } from '../../common/props.ts'
import type { SceneMarker, SceneMarkerSize, SceneMarkerTheme } from '../up-scene-marker/types.ts'

interface PreviewBase {
  id: string
  src: string
  title?: string
}

interface PreviewPhotoBase extends PreviewBase {
  fallbackSrc?: string
  markers?: readonly SceneMarker[]
  placeholderSrc?: string
  size?: SceneMarkerSize
}

export type MediaPreviewItem =
  | (PreviewPhotoBase & { type: 'image' })
  | (PreviewBase & { type: 'video'; poster?: string })
  | (PreviewPhotoBase & { type: 'live'; videoSrc: string })

export const mediaPreviewProps = {
  ...baseProps,
  index: { default: 0, type: Number },
  items: { required: true, type: Array as PropType<readonly MediaPreviewItem[]> },
  markerTheme: { default: 'dark', type: String as PropType<SceneMarkerTheme> },
  modelValue: Boolean
} as const

export type MediaPreviewProps = ExtractPropTypes<typeof mediaPreviewProps>
