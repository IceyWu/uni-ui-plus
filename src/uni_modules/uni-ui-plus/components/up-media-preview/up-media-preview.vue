<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onUnmounted, ref, watch } from 'vue'
import UpLivePhoto from '../up-live-photo/up-live-photo.vue'
import UpSceneMarker from '../up-scene-marker/up-scene-marker.vue'
import type { SceneMarker, SceneMarkerSize } from '../up-scene-marker/types'
import { previewFrame, previewIndex, previewSwipe } from './geometry'
import { type MediaPreviewItem, mediaPreviewProps } from './types'

const props = defineProps(mediaPreviewProps)
const emit = defineEmits<{
  (event: 'update:modelValue', value: boolean): void
  (event: 'update:index', value: number): void
  (event: 'change', value: number, item: MediaPreviewItem): void
  (event: 'marker-activate', marker: SceneMarker, item: MediaPreviewItem): void
}>()

const owner = getCurrentInstance()?.proxy
const videoId = 'media-preview-video-' + getCurrentInstance()?.uid
const index = computed(() => previewIndex(props.index, props.items.length))
const item = computed(() => props.items[index.value])
const shown = computed(() => props.modelValue && !!item.value)
const viewport = ref<SceneMarkerSize>()
const measured = ref<SceneMarkerSize>()
const zoom = ref(1)
const live = ref<{ stopVideo: () => void }>()
const frame = computed(() => {
  const value = item.value
  return value && value.type !== 'video' ? previewFrame(value.size ?? measured.value, viewport.value) : undefined
})
const frameStyle = computed(() => ({
  width: frame.value ? frame.value.width + 'px' : '100%',
  height: frame.value ? frame.value.height + 'px' : '100%',
  transform: 'scale(' + zoom.value + ')'
}))
let touch: { x: number; y: number; started: number } | undefined
let revision = 0

function measure() {
  if (!owner || !shown.value) return
  const current = revision
  uni.createSelectorQuery().in(owner).select('.up-media-preview__stage').boundingClientRect((value) => {
    const rect = Array.isArray(value) ? value[0] : value
    if (revision === current && rect?.width && rect.height) viewport.value = { width: rect.width, height: rect.height }
  }).exec()
}

function readSize(event: unknown) {
  const { detail } = event as { detail?: { width?: number | string; height?: number | string } }
  const width = Number(detail?.width)
  const height = Number(detail?.height)
  if (width > 0 && height > 0) measured.value = { width, height }
}

function stopMedia() {
  if (item.value?.type === 'video' && owner && shown.value) uni.createVideoContext(videoId, owner)?.pause()
  live.value?.stopVideo()
}

function step(delta: number) {
  const next = index.value + delta
  const media = props.items[next]
  if (!media) return
  stopMedia()
  emit('update:index', next)
  emit('change', next, media)
}

function close() {
  stopMedia()
  emit('update:modelValue', false)
}

function activate(marker: SceneMarker) {
  if (item.value) emit('marker-activate', marker, item.value)
}

type PreviewTouch = { touches?: Array<{ pageX: number; pageY: number }>; changedTouches?: Array<{ pageX: number; pageY: number }> }

function startSwipe(event: PreviewTouch) {
  const point = event.touches?.[0]
  touch = point && event.touches?.length === 1 && zoom.value === 1
    ? { x: point.pageX, y: point.pageY, started: Date.now() }
    : undefined
}

function endSwipe(event: PreviewTouch) {
  const point = event.changedTouches?.[0]
  const start = touch
  touch = undefined
  if (point && start) {
    const delta = previewSwipe(point.pageX - start.x, point.pageY - start.y, Date.now() - start.started)
    if (delta) step(delta)
  }
}

watch([shown, () => item.value?.id, () => item.value?.src], () => {
  revision++
  zoom.value = 1
  measured.value = undefined
  touch = undefined
  if (shown.value) void nextTick(measure)
}, { immediate: true })
uni.onWindowResize?.(measure)
onUnmounted(() => uni.offWindowResize?.(measure))
</script>

<script lang="ts">
export default {
  name: 'up-media-preview',
  options: {
    addGlobalClass: true,
    // #ifndef H5
    styleIsolation: 'shared',
    virtualHost: true
    // #endif
  }
}
</script>

<template>
  <view v-if="shown && item" class="up-media-preview" :class="customClass" :style="customStyle">
    <view class="up-media-preview__header">
      <text class="up-media-preview__title">{{ item.title || (index + 1) + ' / ' + items.length }}</text>
      <button class="up-media-preview__button" aria-label="关闭预览" @tap="close">×</button>
    </view>
    <view class="up-media-preview__stage" @touchstart="startSwipe" @touchend="endSwipe" @touchcancel="touch = undefined">
      <video
        v-if="item.type === 'video'"
        :id="videoId"
        :key="item.id + ':' + item.src"
        class="up-media-preview__video"
        :src="item.src"
        :poster="item.poster"
        :controls="true"
        :show-fullscreen-btn="false"
        object-fit="contain"
      />
      <view v-else :key="item.id + ':' + item.src" class="up-media-preview__frame" :style="frameStyle">
        <UpLivePhoto v-if="item.type === 'live'" :src="item.src" :video-src="item.videoSrc" width="100%" height="100%" @load="readSize" />
        <image v-else class="up-media-preview__photo" :src="item.src" mode="aspectFit" @load="readSize" />
        <UpSceneMarker
          v-if="frame && item.markers?.length"
          :markers="item.markers"
          :theme="markerTheme"
          custom-style="z-index: 4;"
          @activate="activate"
        />
      </view>
    </view>
    <view class="up-media-preview__footer">
      <button class="up-media-preview__button" :disabled="index === 0" aria-label="上一项" @tap="step(-1)">‹</button>
      <button v-if="item.type === 'image'" class="up-media-preview__button" :aria-label="zoom === 1 ? '放大照片' : '还原照片'" @tap="zoom = zoom === 1 ? 2 : 1">{{ zoom === 1 ? '+' : '−' }}</button>
      <text v-else class="up-media-preview__count">{{ index + 1 }} / {{ items.length }}</text>
      <button class="up-media-preview__button" :disabled="index === items.length - 1" aria-label="下一项" @tap="step(1)">›</button>
    </view>
  </view>
</template>

<style lang="scss">
@use './index.scss';
</style>
