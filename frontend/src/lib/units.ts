import type { Unit } from '@/lib/api/types'

const LB_PER_KG = 2.20462

/** 서버(kg) 값을 사용자 단위로 변환 (소수 첫째 자리) */
export function fromKg(kg: number, unit: Unit): number {
  const value = unit === 'LB' ? kg * LB_PER_KG : kg
  return Math.round(value * 10) / 10
}

/** 사용자 단위 입력을 서버 저장 단위(kg, 소수 둘째 자리)로 변환 */
export function toKg(value: number, unit: Unit): number {
  const kg = unit === 'LB' ? value / LB_PER_KG : value
  return Math.round(kg * 100) / 100
}

export function unitLabel(unit: Unit): string {
  return unit === 'LB' ? 'lb' : 'kg'
}

export function formatWeight(kg: number, unit: Unit): string {
  return `${fromKg(kg, unit).toLocaleString('ko-KR')}${unitLabel(unit)}`
}
