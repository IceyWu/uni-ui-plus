<script setup lang="ts">
import { ref } from 'vue'
import UpMediaPreview from '../../uni_modules/uni-ui-plus/components/up-media-preview/up-media-preview.vue'
import type { MediaPreviewItem } from '../../uni_modules/uni-ui-plus/components/up-media-preview/types'

const visible = ref(false)
const index = ref(0)
const photo = 'https://oss-console-img-demo-cn-hangzhou-3az.oss-cn-hangzhou.aliyuncs.com/example1.jpg'
const items: MediaPreviewItem[] = [
  { id: 'photo', type: 'image', src: photo, title: '照片', markers: [{ id: 'lookout', x: 0.62, y: 0.55, label: '取景点' }] },
  { id: 'video', type: 'video', src: 'https://unpkg.com/wot-design-uni-assets@1.0.3/VID_115503.mp4', title: '视频' },
  { id: 'live', type: 'live', src: 'https://nest-js.oss-accelerate.aliyuncs.com/nestTest/1/1733058160256.JPEG', videoSrc: 'https://nest-js.oss-accelerate.aliyuncs.com/nestTest/1/1733058160657.MOV', title: '实况照片', markers: [{ id: 'live-lookout', x: 0.57, y: 0.55, label: '实况标记' }] }
]

function open(next: number) {
  index.value = next
  visible.value = true
}
</script>

<template>
  <page-wraper>
    <demo-group title="混排预览">
      <demo-group-item title="在同一个预览里切换">
        <view class="media-preview-demo__entries">
          <button v-for="(item, next) in items" :key="item.id" class="media-preview-demo__entry" @tap="open(next)">
            {{ item.title }}
          </button>
        </view>
      </demo-group-item>
    </demo-group>
    <UpMediaPreview v-model="visible" v-model:index="index" :items="items" />
  </page-wraper>
</template>

<style scoped>
.media-preview-demo__entries { display: flex; flex-wrap: wrap; gap: 8px; }
.media-preview-demo__entry { margin: 0; font-size: 13px; }
</style>
