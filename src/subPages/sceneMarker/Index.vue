<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useDark } from '../../store'
  import type { SceneMarker } from '../../uni_modules/uni-ui-plus/components/up-scene-marker/types'
  import UpLivePhoto from '../../uni_modules/uni-ui-plus/components/up-live-photo/up-live-photo.vue'
  import UpSceneMarker from '../../uni_modules/uni-ui-plus/components/up-scene-marker/up-scene-marker.vue'
  import SceneMarkerStage from './SceneMarkerStage.vue'

  const { isDark } = useDark()
  const theme = computed(() => isDark.value ? 'dark' : 'light')
  const adding = ref(false)
  const lastClicked = ref<SceneMarker>()
  const label = ref('')
  const description = ref('')
  const saved = ref<SceneMarker[]>([])
  const examples: SceneMarker[] = [
    { id: 'one', x: 0.28, y: 0.37, label: '观察点', description: '点标记查看说明。' },
    { id: 'two', x: 0.72, y: 0.62, label: '取景点' }
  ]

  const lastLiveClicked = ref<SceneMarker>()
  const liveMarkers: SceneMarker[] = [{ id: 'live', x: 0.64, y: 0.58, label: '实况取景点' }]
  const liveCover = 'https://nest-js.oss-accelerate.aliyuncs.com/nestTest/1/1733058160256.JPEG'
  const liveVideo = 'https://nest-js.oss-accelerate.aliyuncs.com/nestTest/1/1733058160657.MOV'

  let nextId = 1

  function toggleAdding() {
    adding.value = !adding.value
  }

  function place(point: Pick<SceneMarker, 'x' | 'y'>) {
    const marker = {
      ...point, id: 'custom-' + nextId,
      label: label.value.trim() || '标记 ' + nextId,
      description: description.value.trim()
    }
    saved.value.push(marker)
    label.value = ''
    description.value = ''
    nextId++
    adding.value = false
  }
</script>

<template>
  <page-wraper>
    <view class="marker-demo">
      <demo-group title="基本用法">
        <demo-group-item title="点击圆点或文案">
          <SceneMarkerStage
            stage-id="scene-example"
            :markers="examples"
            :theme="theme"
            @activate="lastClicked = $event"
          />
          <text v-if="lastClicked" class="marker-demo__hint">已点击：{{ lastClicked.label }}{{ lastClicked.description ? ' · ' + lastClicked.description : '' }}</text>
        </demo-group-item>
      </demo-group>
      <demo-group title="实况照片">
        <demo-group-item title="点击标记，长按播放">
          <view class="marker-demo__live">
            <UpLivePhoto :src="liveCover" :video-src="liveVideo" width="100%" height="380rpx" radius="16" />
            <UpSceneMarker
              :markers="liveMarkers"
              :theme="theme"
              custom-class="marker-demo__live-overlay"
              @activate="lastLiveClicked = $event"
            />
          </view>
          <text v-if="lastLiveClicked" class="marker-demo__hint">已点击：{{ lastLiveClicked.label }}</text>
        </demo-group-item>
      </demo-group>
      <demo-group title="添加标记">
        <demo-group-item title="在照片上选点">
          <view class="marker-demo__toolbar">
            <view class="marker-demo__secondary" :class="{ active: adding }" @click="toggleAdding">
              {{ adding ? '取消添加' : '添加标记' }}
            </view>
            <text v-if="adding" class="marker-demo__hint">点照片选择位置</text>
          </view>
            <view v-if="adding" class="marker-demo__copy">
              <input v-model="label" class="marker-demo__input" :maxlength="24" placeholder="标题（选填）" />
              <input v-model="description" class="marker-demo__input" :maxlength="120" placeholder="说明（选填）" />
            </view>
          <SceneMarkerStage
            stage-id="scene-editor"
            :markers="saved"
            :adding="adding"
            :theme="theme"
            @place="place"
            @activate="lastClicked = $event"
          />
        </demo-group-item>
      </demo-group>
    </view>
  </page-wraper>
</template>

<style scoped>
.marker-demo { color: var(--up-text-main, #222); }
.marker-demo__live { position: relative; z-index: 0; overflow: hidden; border-radius: 16rpx; }
.marker-demo__live :deep(.marker-demo__live-overlay) { z-index: 4; }
.marker-demo__toolbar { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }

.marker-demo__secondary { padding: 12rpx 24rpx; border-radius: 40rpx; font-size: 26rpx; background: var(--up-filled-content); color: var(--up-text-secondary); }
.marker-demo__secondary.active { background: var(--up-primary-6); color: #fff; }
.marker-demo__hint { color: var(--up-text-secondary, #777); font-size: 12px; }
.marker-demo__copy { display: flex; flex-direction: column; gap: 8rpx; margin-bottom: 16rpx; }
.marker-demo__input { box-sizing: border-box; height: 64rpx; padding: 0 16rpx; border: 1px solid var(--up-border-main); border-radius: 12rpx; color: var(--up-text-main); background: var(--up-filled-oppo); font-size: 24rpx; }
</style>
