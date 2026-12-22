<script lang="ts" setup>
  import { ref } from 'vue'
  import type { SceneMarker, SceneMarkerSize } from '../../uni_modules/uni-ui-plus/components/up-scene-marker/types'
  import UpSceneMarker from '../../uni_modules/uni-ui-plus/components/up-scene-marker/up-scene-marker.vue'

  const props = defineProps<{
    stageId: string
    markers: SceneMarker[]
    adding?: boolean
    theme: 'light' | 'dark'
  }>()

  const emit = defineEmits<{
    (event: 'activate', marker: SceneMarker): void
    (event: 'place', point: Pick<SceneMarker, 'x' | 'y'>): void
  }>()

  const photo = 'https://oss-console-img-demo-cn-hangzhou-3az.oss-cn-hangzhou.aliyuncs.com/example1.jpg'
  const viewportSize = ref<SceneMarkerSize>()
  const imageSize = ref<SceneMarkerSize>()
  const imageFailed = ref(false)

  interface PhotoTap {
    changedTouches?: Array<{ clientX?: number; clientY?: number }>
    clientX?: number
    clientY?: number
    detail?: { x?: number; y?: number }
  }

  function measure() {
    uni
      .createSelectorQuery()
      .select('#' + props.stageId)
      .boundingClientRect((value) => {
        const rect = Array.isArray(value) ? value[0] : value
        if (rect?.width && rect.height) {
          viewportSize.value = { height: rect.height, width: rect.width }
        }
      })
      .exec()
  }

  function onImageLoad({ detail }: { detail: { width: string | number; height: string | number } }) {
    imageSize.value = { height: Number(detail.height), width: Number(detail.width) }
    imageFailed.value = false
    measure()
  }

  function tapPhoto(event: PhotoTap) {
    const size = imageSize.value
    if (!props.adding || !size) {
      return
    }

    const touch = event.changedTouches?.[0]
    const clientX = touch?.clientX ?? event.clientX
    const clientY = touch?.clientY ?? event.clientY
    const query = uni.createSelectorQuery()
    query.select('#' + props.stageId).boundingClientRect(() => {})
    query.selectViewport().scrollOffset(() => {})
    query.exec(([rect, scroll]) => {
      if (!rect || !props.adding) {
        return
      }
      const x = clientX ?? (event.detail?.x === undefined ? undefined : event.detail.x - (scroll?.scrollLeft ?? 0))
      const y = clientY ?? (event.detail?.y === undefined ? undefined : event.detail.y - (scroll?.scrollTop ?? 0))
      if (x === undefined || y === undefined) {
        return
      }

      const scale = Math.min(rect.width / size.width, rect.height / size.height)
      const width = size.width * scale
      const height = size.height * scale
      const nx = (x - rect.left - (rect.width - width) / 2) / width
      const ny = (y - rect.top - (rect.height - height) / 2) / height
      if (!Number.isFinite(nx) || !Number.isFinite(ny) || nx < 0 || nx > 1 || ny < 0 || ny > 1) {
        return
      }
      emit('place', { x: nx, y: ny })
    })
  }
</script>

<template>
  <view class="marker-stage" :id="stageId">
    <image class="marker-stage__photo" mode="aspectFit" :src="photo" @error="imageFailed = true" @load="onImageLoad" @tap="tapPhoto" />
    <text class="marker-stage__error" v-if="imageFailed">示例图片加载失败</text>
    <UpSceneMarker
      v-if="imageSize && viewportSize"
      :image-size="imageSize"
      :markers="markers"
      :theme="theme"
      :viewport-size="viewportSize"
      @activate="emit('activate', $event)"
    />
  </view>
</template>

<style scoped>
  .marker-stage {
    position: relative;
    width: 100%;
    height: 380rpx;
    overflow: hidden;
    background: var(--up-filled-content, #e2e8eb);
    border-radius: 16rpx;
  }
  .marker-stage__photo {
    display: block;
    width: 100%;
    height: 100%;
  }
  .marker-stage__error {
    position: absolute;
    top: 45%;
    left: 12px;
    font-size: 13px;
    color: var(--up-text-secondary, #777);
  }
</style>
