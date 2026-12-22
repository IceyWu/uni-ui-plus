import { describe, expect, it } from 'vitest'
import { previewFrame, previewIndex, previewSwipe } from '../../src/uni_modules/uni-ui-plus/components/up-media-preview/geometry'

describe('media preview', () => {
  it('clamps the active index and handles an empty list', () => {
    expect(previewIndex(4, 3)).toBe(2)
    expect(previewIndex(2, 0)).toBe(0)
    expect(previewIndex(Number.NaN, 3)).toBe(0)
  })

  it('fits a portrait without using the surrounding letterbox', () => {
    expect(previewFrame({ width: 200, height: 400 }, { width: 500, height: 300 })).toEqual({ width: 150, height: 300 })
    expect(previewFrame({ width: 0, height: 400 }, { width: 500, height: 300 })).toBeUndefined()
  })

  it('accepts short horizontal swipes but rejects scroll and long presses', () => {
    expect(previewSwipe(-50, 5, 120)).toBe(1)
    expect(previewSwipe(55, 10, 120)).toBe(-1)
    expect(previewSwipe(50, 48, 120)).toBe(0)
    expect(previewSwipe(50, 5, 700)).toBe(0)
  })
})
