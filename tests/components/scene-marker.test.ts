import { mount } from '@vue/test-utils'
import { h } from 'vue'
import UpSceneMarker from '../../src/uni_modules/uni-ui-plus/components/up-scene-marker/up-scene-marker.vue'
import { describe, expect, it } from 'vitest'
import { markerPosition } from '../../src/uni_modules/uni-ui-plus/components/up-scene-marker/position'

describe('scene marker positioning', () => {
  const corner = { id: 'corner', x: 0, y: 1 }

  it('accepts edge coordinates without changing them when the layer matches the image', () => {
    expect(markerPosition(corner)).toEqual({ x: 0, y: 1 })
  })

  it('anchors to a portrait image, not its horizontal letterbox', () => {
    expect(markerPosition(corner, { width: 100, height: 200 }, { width: 300, height: 200 }))
      .toEqual({ x: 1 / 3, y: 1 })
  })

  it('anchors to a landscape image, not its vertical letterbox', () => {
    expect(markerPosition(corner, { width: 200, height: 100 }, { width: 200, height: 200 }))
      .toEqual({ x: 0, y: 0.75 })
  })

  it('skips invalid coordinates and incomplete dimensions', () => {
    expect(markerPosition({ ...corner, x: NaN })).toBeUndefined()
    expect(markerPosition({ ...corner, y: 1.01 })).toBeUndefined()
    expect(markerPosition(corner, { width: 100, height: 0 }, { width: 200, height: 200 })).toBeUndefined()
    expect(markerPosition(corner, { width: 100, height: 100 })).toBeUndefined()
  })
})

it('emits the same marker for the dot and the label without bubbling or opening a layer', async () => {
  const marker = { id: 'sun', x: 0.3, y: 0.4, label: 'Sun', description: 'Sunrise' }
  const parentClicks: MouseEvent[] = []
  const parent = mount({
    render: () => h('div', { onClick: (event: MouseEvent) => parentClicks.push(event) }, [
      h(UpSceneMarker, { markers: [marker] })
    ])
  })
  const wrapper = parent.getComponent(UpSceneMarker)
  await wrapper.get('.up-scene-marker__dot').trigger('click')
  await wrapper.get('.up-scene-marker__label').trigger('click')
  expect(wrapper.emitted('activate')).toEqual([[marker], [marker]])
  expect(parentClicks).toEqual([])
  expect(wrapper.text()).not.toContain('Sunrise')
})
