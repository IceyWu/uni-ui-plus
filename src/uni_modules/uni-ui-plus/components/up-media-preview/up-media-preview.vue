<script lang="ts" setup>
  import { computed, getCurrentInstance, nextTick, onUnmounted, ref, watch } from 'vue'
  import UpLivePhoto from '../up-live-photo/up-live-photo.vue'
  import type { SceneMarker, SceneMarkerSize } from '../up-scene-marker/types'
  import UpSceneMarker from '../up-scene-marker/up-scene-marker.vue'
  import { previewFrame, previewIndex, previewSwipe, previewTopInset } from './geometry'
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
  const topInsetStyle = ref<{ paddingTop: string }>()

  // The custom navigation page includes the status bar; menu bounds are in screen px.
  function layout() {
    if (!shown.value) {
      return
    }
    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect?.()
    const status = uni.getWindowInfo?.().statusBarHeight ?? uni.getSystemInfoSync().statusBarHeight
    topInsetStyle.value = { paddingTop: previewTopInset(menu?.bottom, status) + 'px' }
    // #endif
    nextTick(measure)
  }
  const measured = ref<SceneMarkerSize>()
  const zoom = ref(1)
  const photoState = ref<'loading' | 'ready' | 'error'>('loading')
  const photoAttempt = ref(0)
  const usingFallback = ref(false)
  const photoSource = computed(() => {
    const { value } = item
    return value && value.type !== 'video' && usingFallback.value ? value.fallbackSrc || value.src : value?.src
  })
  let photoTimer: ReturnType<typeof setTimeout> | undefined
  const live = ref<{ stopVideo: () => void }>()
  const frame = computed(() => {
    const { value } = item
    return value && value.type !== 'video' ? previewFrame(value.size ?? measured.value, viewport.value) : undefined
  })
  const frameStyle = computed(() => ({
    height: frame.value ? frame.value.height + 'px' : '100%',
    transform: 'scale(' + zoom.value + ')',
    width: frame.value ? frame.value.width + 'px' : '100%'
  }))
  let touch: { x: number; y: number; started: number } | undefined
  let revision = 0

  function measure() {
    if (!owner || !shown.value) {
      return
    }
    const current = revision
    uni
      .createSelectorQuery()
      .in(owner)
      .select('.up-media-preview__stage')
      .boundingClientRect((value) => {
        const rect = Array.isArray(value) ? value[0] : value
        if (revision === current && rect?.width && rect.height) {
          viewport.value = { height: rect.height, width: rect.width }
        }
      })
      .exec()
  }

  function readSize(event: unknown) {
    const { detail } = event as { detail?: { width?: number | string; height?: number | string } }
    const width = Number(detail?.width)
    const height = Number(detail?.height)
    if (width > 0 && height > 0) {
      measured.value = { height, width }
    }
    clearTimeout(photoTimer)
    photoState.value = 'ready'
  }

  function hasPhotoFallback() {
    const { value } = item
    return !usingFallback.value && value && value.type !== 'video' && value.fallbackSrc && value.fallbackSrc !== value.src
  }

  function startPhotoTimer() {
    clearTimeout(photoTimer)
    if (!shown.value || item.value?.type === 'video') {
      return
    }
    photoTimer = setTimeout(handlePhotoError, hasPhotoFallback() ? 2500 : 12_000)
  }

  function handlePhotoError() {
    clearTimeout(photoTimer)
    if (hasPhotoFallback()) {
      usingFallback.value = true
      photoAttempt.value += 1
      startPhotoTimer()
      return
    }
    photoState.value = 'error'
  }

  function retryPhoto() {
    usingFallback.value = false
    photoState.value = 'loading'
    photoAttempt.value += 1
    startPhotoTimer()
  }

  function stopMedia() {
    if (item.value?.type === 'video' && owner && shown.value) {
      uni.createVideoContext(videoId, owner)?.pause()
    }
    live.value?.stopVideo()
  }

  function step(delta: number) {
    const next = index.value + delta
    const media = props.items[next]
    if (!media) {
      return
    }
    stopMedia()
    emit('update:index', next)
    emit('change', next, media)
  }

  function close() {
    stopMedia()
    emit('update:modelValue', false)
  }

  function activate(marker: SceneMarker) {
    if (item.value) {
      emit('marker-activate', marker, item.value)
    }
  }

  type PreviewTouch = { touches?: Array<{ pageX: number; pageY: number }>; changedTouches?: Array<{ pageX: number; pageY: number }> }

  function startSwipe(event: PreviewTouch) {
    const point = event.touches?.[0]
    touch = point && event.touches?.length === 1 && zoom.value === 1 ? { started: Date.now(), x: point.pageX, y: point.pageY } : undefined
  }

  function endSwipe(event: PreviewTouch) {
    const point = event.changedTouches?.[0]
    const start = touch
    touch = undefined
    if (point && start) {
      const delta = previewSwipe(point.pageX - start.x, point.pageY - start.y, Date.now() - start.started)
      if (delta) {
        step(delta)
      }
    }
  }

  watch(
    [shown, () => item.value?.id, () => item.value?.src],
    () => {
      revision += 1
      zoom.value = 1
      photoState.value = 'loading'
      photoAttempt.value = 0
      usingFallback.value = false
      startPhotoTimer()
      measured.value = undefined
      touch = undefined
      layout()
    },
    { immediate: true }
  )
  uni.onWindowResize?.(layout)
  onUnmounted(() => {
    clearTimeout(photoTimer)
    uni.offWindowResize?.(layout)
  })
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
  <view class="up-media-preview" v-if="shown && item" :class="customClass" :style="[customStyle, topInsetStyle]">
    <view class="up-media-preview__header">
      <text class="up-media-preview__title">{{ item.title || (index + 1) + ' / ' + items.length }}</text>
      <button aria-label="关闭预览" class="up-media-preview__button" @tap="close">
        <view aria-hidden="true" class="up-media-preview__close-icon" />
      </button>
    </view>
    <view class="up-media-preview__stage" @touchcancel="touch = undefined" @touchend="endSwipe" @touchstart="startSwipe">
      <view
        class="up-media-preview__placeholder"
        v-if="item.type !== 'video' && (item.placeholderSrc || photoState !== 'ready')"
        :key="item.id + ':' + item.src"
        :class="{ 'is-ready': photoState === 'ready' }"
      >
        <image class="up-media-preview__photo" mode="aspectFill" v-if="item.placeholderSrc" :src="item.placeholderSrc" />
      </view>
      <video
        class="up-media-preview__video"
        object-fit="contain"
        v-if="item.type === 'video'"
        :key="item.id + ':' + item.src"
        :controls="true"
        :id="videoId"
        :poster="item.poster"
        :show-fullscreen-btn="false"
        :src="item.src"
      />
      <view class="up-media-preview__frame" v-else :key="item.id + ':' + item.src" :style="frameStyle">
        <view class="up-media-preview__photo-layer" :key="photoAttempt" :class="{ 'is-ready': photoState === 'ready' }">
          <UpLivePhoto
            height="100%"
            width="100%"
            v-if="item.type === 'live'"
            :delay="0"
            :lazy-load="false"
            :src="photoSource"
            :video-src="item.videoSrc"
            @error="handlePhotoError"
            @load="readSize"
          />
          <image
            class="up-media-preview__photo"
            mode="aspectFit"
            v-else
            :lazy-load="false"
            :src="photoSource"
            @error="handlePhotoError"
            @load="readSize"
          />
        </view>
        <UpSceneMarker
          custom-style="z-index: 4;"
          v-if="photoState === 'ready' && frame && item.markers?.length"
          :markers="item.markers"
          :theme="markerTheme"
          @activate="activate"
        />
      </view>
      <view class="up-media-preview__loading" v-if="item.type !== 'video' && photoState === 'loading'"><text>图片加载中…</text></view>
      <button class="up-media-preview__retry" v-if="item.type !== 'video' && photoState === 'error'" @tap.stop="retryPhoto">
        图片加载失败，点击重试
      </button>
    </view>
    <view class="up-media-preview__footer">
      <button aria-label="上一项" class="up-media-preview__button" :disabled="index === 0" @tap="step(-1)">
        <view aria-hidden="true" class="up-media-preview__arrow is-previous" />
      </button>
      <button
        class="up-media-preview__button"
        v-if="item.type === 'image'"
        :aria-label="zoom === 1 ? '放大照片' : '还原照片'"
        @tap="zoom = zoom === 1 ? 2 : 1"
      >
        <view aria-hidden="true" class="up-media-preview__zoom-icon" :class="{ 'is-plus': zoom === 1 }" />
      </button>
      <text class="up-media-preview__count" v-else>{{ index + 1 }} / {{ items.length }}</text>
      <button aria-label="下一项" class="up-media-preview__button" :disabled="index === items.length - 1" @tap="step(1)">
        <view aria-hidden="true" class="up-media-preview__arrow is-next" />
      </button>
    </view>
  </view>
</template>

<style lang="scss">
@use './index.scss';
</style>
