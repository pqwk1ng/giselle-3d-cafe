import type { ThreeElements } from '@react-three/fiber'
import { box, cyl, mat, sphere } from '../materials'

type V3 = [number, number, number]
type MatOpts = Parameters<typeof mat>[1]

interface PrimProps extends Omit<ThreeElements['mesh'], 'args'> {
  p?: V3
  s?: V3
  c?: string
  o?: MatOpts
  shadow?: boolean
}

/** 单位立方体，按 s 缩放 */
export function B({ p = [0, 0, 0], s = [1, 1, 1], c = '#fff', o, shadow = true, ...rest }: PrimProps) {
  return <mesh geometry={box} material={mat(c, o)} position={p} scale={s} castShadow={shadow} receiveShadow {...rest} />
}

/** 单位圆柱（半径 1，高 1），s = [rx, h, rz] */
export function C({ p = [0, 0, 0], s = [1, 1, 1], c = '#fff', o, shadow = true, ...rest }: PrimProps) {
  return <mesh geometry={cyl} material={mat(c, o)} position={p} scale={s} castShadow={shadow} receiveShadow {...rest} />
}

/** 单位球 */
export function S({ p = [0, 0, 0], s = [1, 1, 1], c = '#fff', o, shadow = true, ...rest }: PrimProps) {
  return <mesh geometry={sphere} material={mat(c, o)} position={p} scale={s} castShadow={shadow} receiveShadow {...rest} />
}
