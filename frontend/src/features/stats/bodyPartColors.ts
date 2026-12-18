import { BODY_PARTS } from '@/features/workout/bodyParts'
import type { BodyPart } from '@/lib/api/types'

/** 부위(엔티티)에 색을 고정 배정한다. 순위·필터와 무관하게 같은 부위는 항상 같은 색. */
export const BODY_PART_COLORS = Object.fromEntries(
  BODY_PARTS.map((part, index) => [part, `var(--series-${index + 1})`]),
) as Record<BodyPart, string>
