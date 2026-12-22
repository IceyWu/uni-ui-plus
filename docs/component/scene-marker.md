# SceneMarker 照片标记

在照片上叠加标记。支持 H5 和微信小程序的普通视图，不依赖浏览器 DOM。点圆点或标题都会触发同一个事件；组件不弹窗，也不接管预览或跳转。

## 基本用法

```vue
<script setup lang="ts">
import type { SceneMarker } from 'uni-ui-plus'

const markers: SceneMarker[] = [
  { id: 'peak', x: 0.65, y: 0.31, label: '山峰', description: '日出时能看到山脊。' }
]

function activate(marker: SceneMarker) {
  console.log(marker)
}
</script>

<template>
  <view style="position: relative; width: 272px; height: 220px">
    <image src="/static/landscape.jpg" mode="aspectFit" style="width: 100%; height: 100%" />
    <up-scene-marker
      :markers="markers"
      :image-size="{ width: 600, height: 360 }"
      :viewport-size="{ width: 272, height: 220 }"
      @activate="activate"
    />
  </view>
</template>
```

## 实况照片

示例复用 LivePhoto 的封面和视频。长按照片播放，点圆点或标题只触发标记事件。标记层是播放器的同级覆盖层，落点按示例的显示框定位；这里不把裁剪后的画面当作原图坐标。

## 添加标记

示例复用图片组件 Demo 的照片。点「添加标记」，输入标题和说明，再点照片落点。添加逻辑只在 Demo 中，调用方通过更新 `markers` 控制展示；说明随点击事件返回，不会弹出。示例跟随文档主题。

## 属性

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `markers` | `SceneMarker[]` | 必传；每点有唯一 `id`、`x`、`y`，可选 `label`、`description`。左上为 (0,0)，右下为 (1,1)。无效坐标不展示。 |
| `image-size` | `{ width, height }` | 图片本身的尺寸，须与 `viewport-size` 一起传，用于居中的 `aspectFit`。 |
| `viewport-size` | `{ width, height }` | 图片外框实际宽高，单位为像素，外框变化后更新。 |
| `theme` | `'light' \| 'dark'` | 显式指定主题；省略时跟随系统媒体查询，未匹配时为亮色。 |

如果外框就是图片真实显示范围，可省略两组尺寸。若图片有留白，请同时提供两组尺寸；不适用于裁剪模式 `aspectFill`。父容器要有定位和尺寸。原生 `uni.previewImage` 不支持叠加自定义视图，应在可控的页面或预览容器中使用。

## 事件

`activate(marker)`：点圆点或标题触发一次，返回原始标记对象。点击不会传给底下的图片。打开说明、跳转等后续行为由调用方决定。
