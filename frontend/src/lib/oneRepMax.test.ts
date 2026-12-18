import { estimateOneRepMax, totalVolume } from './oneRepMax'

describe('estimateOneRepMax', () => {
  it('1회면 무게 그대로', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100)
  })
  it('Epley 공식으로 계산', () => {
    expect(estimateOneRepMax(100, 5)).toBe(116.7)
  })
  it('0 이하 입력은 0', () => {
    expect(estimateOneRepMax(0, 5)).toBe(0)
    expect(estimateOneRepMax(100, 0)).toBe(0)
  })
})

describe('totalVolume', () => {
  it('무게 × 횟수 합', () => {
    expect(totalVolume([{ weight: 60, reps: 10 }, { weight: 70, reps: 8 }])).toBe(1160)
  })
})
