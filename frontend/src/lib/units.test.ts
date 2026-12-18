import { formatWeight, fromKg, toKg } from './units'

describe('units', () => {
  it('kg은 그대로', () => {
    expect(fromKg(62.5, 'KG')).toBe(62.5)
    expect(toKg(62.5, 'KG')).toBe(62.5)
  })
  it('lb 변환 후 되돌리면 원래 kg에 가깝다', () => {
    expect(fromKg(100, 'LB')).toBe(220.5)
    expect(toKg(225, 'LB')).toBe(102.06)
  })
  it('표시 형식', () => {
    expect(formatWeight(12340, 'KG')).toBe('12,340kg')
  })
})
