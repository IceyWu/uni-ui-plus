import { describe, expect, it } from 'vitest'
import { previewFrame, previewIndex, previewSwipe, previewTopInset } from '../../src/uni_modules/uni-ui-plus/components/up-media-preview/geometry'

describe('media preview', () => {
  it('clamps the active index and handles an empty list', () => {
    expect(previewIndex(4, 3)).toBe(2)
    expect(previewIndex(2, 0)).toBe(0)
    expect(previewIndex(Number.NaN, 3)).toBe(0)
  })

  it('fits a portrait without using the surrounding letterbox', () => {
    expect(previewFrame({ height: 400, width: 200 }, { height: 300, width: 500 })).toEqual({ height: 300, width: 150 })
    expect(previewFrame({ height: 400, width: 0 }, { height: 300, width: 500 })).toBeUndefined()
  })

  it('places the toolbar below the native menu and falls back when bounds are unavailable', () => {
    expect(previewTopInset(91, 47)).toBe(91)
    expect(previewTopInset(56, 24)).toBe(56)
    expect(previewTopInset(0, 47)).toBe(91)
    expect(previewTopInset(undefined, undefined)).toBe(68)
  })

  it('accepts short horizontal swipes but rejects scroll and long presses', () => {
    expect(previewSwipe(-50, 5, 120)).toBe(1)
    expect(previewSwipe(55, 10, 120)).toBe(-1)
    expect(previewSwipe(50, 48, 120)).toBe(0)
    expect(previewSwipe(50, 5, 700)).toBe(0)
  })
})
