# MediaPreview 媒体预览

在同一个全屏预览里切换照片、视频和实况照片。只挂载当前媒体，切换或关闭时停止播放，不调用系统图片预览。

## 基本用法

```vue
<script setup lang="ts">
import { ref } from 'vue'
import type { MediaPreviewItem } from 'uni-ui-plus'

const visible = ref(false)
const index = ref(0)
const items: MediaPreviewItem[] = [
  { id: 'image', type: 'image', src: '/static/photo.jpg' },
  { id: 'video', type: 'video', src: '/static/video.mp4' },
  { id: 'live', type: 'live', src: '/static/cover.jpg', videoSrc: '/static/live.mp4' }
]
</script>

<template>
  <button @tap="visible = true">预览</button>
  <up-media-preview v-model="visible" v-model:index="index" :items="items" />
</template>
```

照片有放大按钮；实况长按播放。左右按钮可切换所有媒体。照片和实况也可横滑；原生视频控制区域可能截获手势，视频页可用底部按钮切换。

## 数据和事件

- 每项必传唯一 `id`、`type`、`src`，可传 `title`。视频可传 `poster`；实况须同时提供封面 `src` 和 `videoSrc`。
- 照片和实况支持 `markers`，坐标以原图为准。可传 `size: { width, height }`，否则读取封面尺寸。放大时标记和图片一起变换。
- `change(index, item)` 在组件内切换时触发；`marker-activate(marker, item)` 返回标记与对应的媒体，不弹层。通过 `marker-theme` 可选择 `light` 或 `dark`。
