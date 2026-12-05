import { differenceEuclidean } from 'culori'

const okLabDistance = differenceEuclidean('oklab')

/** Preserve the chosen user color on every surface. */
export function userTone(hex: string, _mode: 'light' | 'dark'): string {
  return hex
}

/** CIE OKLab distance on the customary 0–100 scale. */
export function userColorDistance(a: string, b: string): number {
  return 100 * okLabDistance(a, b)
}

export function userColorVars(color: string | null): { '--uc': string; '--uc-dark': string } {
  const hex = color ?? '#788383'
  return { '--uc': userTone(hex, 'light'), '--uc-dark': userTone(hex, 'dark') }
}
