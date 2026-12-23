import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CAFE, PALETTE } from '../../data/constants'
import { box } from '../materials'
import { player } from '../../store/runtime'
import { isInsideCafe } from './colliders'

type Axis = 'x' | 'z'

interface FadeEntry {
  mats: THREE.MeshStandardMaterial[]
  axis: Axis
  at: number
  out: 1 | -1
  base: number[]
}
const fadeRegistry: FadeEntry[] = []

/**
 * 当小猫在室内、而相机位于某面外墙的外侧时，把那面墙淡出，
 * 避免墙体挡住视线（微缩“娃娃屋”剖面效果）。
 */
export function WallFader() {
  useFrame(({ camera }, dt) => {
    const inside = isInsideCafe(player.pos.x, player.pos.z)
    for (const f of fadeRegistry) {
      const c = f.axis === 'z' ? camera.position.z : camera.position.x
      const hide = inside && (c - f.at) * f.out > -0.2
      f.mats.forEach((m, i) => {
        const target = hide ? 0.08 : f.base[i]
        m.opacity = THREE.MathUtils.damp(m.opacity, target, 10, dt)
        const transparent = m.opacity < 0.999
        if (m.transparent !== transparent) {
          m.transparent = transparent
          m.depthWrite = !transparent
          m.needsUpdate = true
        }
      })
    }
  })
  return null
}

export interface Opening {
  c: number // 沿墙方向的中心
  w: number // 宽度
  door?: boolean
}

interface WallProps {
  axis: Axis // 'z'：墙沿 X 延伸、位于 z=at；'x'：墙沿 Z 延伸、位于 x=at
  at: number
  out: 1 | -1
  from: number
  to: number
  y0: number
  h: number
  openings?: Opening[]
  color?: string
}

const SILL = 0.85
const HEAD = 2.55

/** 带窗洞 / 门洞的外墙段，自动拼接实体块 + 发光玻璃 + 木框 */
export function Wall({ axis, at, out, from, to, y0, h, openings = [], color = '#ddd3ea' }: WallProps) {
  const T = CAFE.wallT
  const mats = useMemo(
    () => ({
      wall: new THREE.MeshStandardMaterial({ color, roughness: 0.92 }),
      trim: new THREE.MeshStandardMaterial({ color: PALETTE.woodDark, roughness: 0.7 }),
      glass: new THREE.MeshStandardMaterial({
        color: '#ffe7b8',
        emissive: new THREE.Color(PALETTE.warm),
        emissiveIntensity: 0.55,
        roughness: 0.15,
        transparent: true,
        opacity: 0.38,
        depthWrite: false,
      }),
    }),
    [color],
  )
  useEffect(() => {
    const entry: FadeEntry = { mats: [mats.wall, mats.trim, mats.glass], axis, at, out, base: [1, 1, 0.38] }
    fadeRegistry.push(entry)
    return () => {
      fadeRegistry.splice(fadeRegistry.indexOf(entry), 1)
    }
  }, [mats, axis, at, out])

  const pieces = useMemo(() => {
    const list: { a: number; b: number; y: number; hh: number; kind: 'wall' | 'trim' | 'glass'; depth?: number }[] = []
    const ops = [...openings].sort((p, q) => p.c - q.c)
    let cursor = from
    for (const o of ops) {
      const a = o.c - o.w / 2
      const b = o.c + o.w / 2
      if (a > cursor) list.push({ a: cursor, b: a, y: y0 + h / 2, hh: h, kind: 'wall' })
      if (o.door) {
        const top = 2.75
        list.push({ a, b, y: y0 + top + (h - top) / 2, hh: h - top, kind: 'wall' })
        list.push({ a: a - 0.08, b: a + 0.04, y: y0 + top / 2, hh: top, kind: 'trim', depth: T + 0.08 })
        list.push({ a: b - 0.04, b: b + 0.08, y: y0 + top / 2, hh: top, kind: 'trim', depth: T + 0.08 })
        list.push({ a: a - 0.08, b: b + 0.08, y: y0 + top + 0.05, hh: 0.12, kind: 'trim', depth: T + 0.08 })
      } else {
        list.push({ a, b, y: y0 + SILL / 2, hh: SILL, kind: 'wall' })
        list.push({ a, b, y: y0 + HEAD + (h - HEAD) / 2, hh: h - HEAD, kind: 'wall' })
        list.push({ a, b, y: y0 + (SILL + HEAD) / 2, hh: HEAD - SILL, kind: 'glass', depth: 0.04 })
        // 窗框
        list.push({ a: a - 0.06, b: b + 0.06, y: y0 + SILL, hh: 0.1, kind: 'trim', depth: T + 0.12 })
        list.push({ a: a - 0.06, b: b + 0.06, y: y0 + HEAD, hh: 0.1, kind: 'trim', depth: T + 0.08 })
        list.push({ a: o.c - 0.03, b: o.c + 0.03, y: y0 + (SILL + HEAD) / 2, hh: HEAD - SILL, kind: 'trim', depth: 0.08 })
        list.push({ a: a, b: b, y: y0 + (SILL + HEAD) / 2, hh: 0.05, kind: 'trim', depth: 0.08 })
      }
      cursor = b
    }
    if (cursor < to) list.push({ a: cursor, b: to, y: y0 + h / 2, hh: h, kind: 'wall' })
    // 楼层腰线
    list.push({ a: from - 0.1, b: to + 0.1, y: y0 + h - 0.08, hh: 0.16, kind: 'trim', depth: T + 0.1 })
    return list
  }, [openings, from, to, y0, h, T])

  return (
    <group>
      {pieces.map((pc, i) => {
        const len = pc.b - pc.a
        const mid = (pc.a + pc.b) / 2
        const d = pc.depth ?? T
        const pos: [number, number, number] = axis === 'z' ? [mid, pc.y, at] : [at, pc.y, mid]
        const scl: [number, number, number] = axis === 'z' ? [len, pc.hh, d] : [d, pc.hh, len]
        return (
          <mesh
            key={i}
            geometry={box}
            material={mats[pc.kind]}
            position={pos}
            scale={scl}
            castShadow={pc.kind !== 'glass'}
            receiveShadow={pc.kind !== 'glass'}
          />
        )
      })}
    </group>
  )
}
