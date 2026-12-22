<script lang="ts" setup>
  import { computed } from 'vue'
  import { markerPosition } from './position'
  import { type SceneMarkerEmits, sceneMarkerProps } from './types'

  const props = defineProps(sceneMarkerProps)
  const emit = defineEmits<SceneMarkerEmits>()

  const points = computed(() =>
    props.markers.flatMap((marker) => {
      const position = markerPosition(marker, props.imageSize, props.viewportSize)
      if (!position) {
        return []
      }
      return [
        {
          left: position.x > 0.5,
          marker,
          style: { left: `${position.x * 100}%`, top: `${position.y * 100}%` }
        }
      ]
    })
  )
</script>

<script lang="ts">
  import { PREFIX } from '../../common/event'

  const componentName = `${PREFIX}-scene-marker`
  export default {
    name: componentName,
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
  <view class="up-scene-marker" :class="[theme ? 'up-scene-marker--' + theme : '', customClass]" :style="customStyle">
    <button
      class="up-scene-marker__point"
      hover-class="none"
      v-for="point in points"
      :key="point.marker.id"
      :aria-label="point.marker.label || '照片标记'"
      :class="{ 'up-scene-marker__point--left': point.left }"
      :style="point.style"
      @click.stop="emit('activate', point.marker)"
    >
      <view class="up-scene-marker__hit"><view class="up-scene-marker__dot" /></view>
      <text class="up-scene-marker__label" v-if="point.marker.label">{{ point.marker.label }}</text>
    </button>
  </view>
</template>

<style lang="scss">
@use './index.scss';
</style>
