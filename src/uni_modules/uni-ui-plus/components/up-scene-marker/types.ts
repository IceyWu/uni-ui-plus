import type { ExtractPropTypes, PropType } from 'vue'
import { baseProps } from '../../common/props.ts'

export interface SceneMarker {
  id: string
  x: number
  y: number
  label?: string
  description?: string
}

export interface SceneMarkerSize {
  width: number
  height: number
}

export type SceneMarkerTheme = 'light' | 'dark'

export const sceneMarkerProps = {
  ...baseProps,
  imageSize: Object as PropType<SceneMarkerSize>,
  markers: {
    required: true,
    type: Array as PropType<readonly SceneMarker[]>
  },
  theme: String as PropType<SceneMarkerTheme>,
  viewportSize: Object as PropType<SceneMarkerSize>
} as const

export type SceneMarkerProps = ExtractPropTypes<typeof sceneMarkerProps>

export interface SceneMarkerEmits {
  (event: 'activate', marker: SceneMarker): void
}
