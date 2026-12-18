import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { ApiError } from './client'

/** 서버 검증 에러를 폼 필드에 반영한다. 필드에 매핑되지 않은 에러는 root에 표시. */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldsByCode: Partial<Record<string, Path<T>>> = {},
) {
  if (!(error instanceof ApiError)) {
    setError('root', { message: '네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' })
    return
  }
  const field = fieldsByCode[error.code]
  if (field) {
    setError(field, { message: error.message })
    return
  }
  if (error.fieldErrors.length > 0) {
    error.fieldErrors.forEach((fe) => setError(fe.field as Path<T>, { message: fe.reason }))
    return
  }
  setError('root', { message: error.message })
}
