import type { BodyPart } from '@/lib/api/types'

export const BODY_PART_LABELS: Record<BodyPart, string> = {
  CHEST: '가슴',
  BACK: '등',
  SHOULDERS: '어깨',
  LEGS: '하체',
  ARMS: '팔',
  CORE: '코어',
  CARDIO: '유산소',
  FULL_BODY: '전신',
}

export const BODY_PARTS = Object.keys(BODY_PART_LABELS) as BodyPart[]
