import { useMemo } from 'react'
import * as THREE from 'three'
import { CAFE, PALETTE } from '../../data/constants'
import { useGame } from '../../store/useGame'
import { signTexture, stripeTexture, woodFloorTexture, boardTexture } from '../textures'
import { B } from './prims'
import { Wall, WallFader } from './Wall'
import { STAIR1, STAIR2, type StairDef } from './colliders'
import { Floor1 } from './Floor1'
import { Floor2 } from './Floor2'
import { Roof } from './Roof'

const { minX, maxX, minZ, maxZ, floor2: F2, roof: RF, doorHalf: D } = CAFE
const W = maxX - minX
const Dp = maxZ - minZ

export function Cafe() {
  const zone = useGame((s) => s.zone)
  // 剖面显示：在一楼时隐藏二楼与屋顶；在二楼时隐藏屋顶
  const showF2 = zone !== 'floor1'
  const showRoof = zone !== 'floor1' && zone !== 'floor2'

  return (
    <group>
      <WallFader />
      <Foundation />
      {/* —— 一楼 —— */}
      <group>
        <Wall axis="z" at={maxZ} out={1} from={minX} to={maxX} y0={0} h={F2} openings={[{ c: -5.2, w: 2.6 }, { c: 0, w: D * 2, door: true }, { c: 5.2, w: 2.6 }]} />
        <Wall axis="z" at={minZ} out={-1} from={minX} to={maxX} y0={0} h={F2} openings={[{ c: 5.2, w: 1.6 }]} />
        <Wall axis="x" at={minX} out={-1} from={minZ} to={maxZ} y0={0} h={F2} openings={[{ c: -1, w: 1.8 }]} />
        <Wall axis="x" at={maxX} out={1} from={minZ} to={maxZ} y0={0} h={F2} openings={[{ c: 1.2, w: 2.2 }]} />
        <Stairs s={STAIR1} dir={-1} />
        <Floor1 />
      </group>

      {/* —— 二楼 —— */}
      <group visible={showF2}>
        <Slab y={F2} holes="f2" />
        <Wall axis="z" at={maxZ} out={1} from={minX} to={maxX} y0={F2} h={RF - F2} openings={[{ c: -4.5, w: 2.2 }, { c: 0, w: 2.2 }, { c: 4.5, w: 2.2 }]} />
        <Wall axis="z" at={minZ} out={-1} from={minX} to={maxX} y0={F2} h={RF - F2} openings={[{ c: -6.4, w: 1.4 }]} />
        <Wall axis="x" at={minX} out={-1} from={minZ} to={maxZ} y0={F2} h={RF - F2} openings={[{ c: 0, w: 2.4 }]} />
        <Wall axis="x" at={maxX} out={1} from={minZ} to={maxZ} y0={F2} h={RF - F2} openings={[{ c: 0, w: 2.4 }]} />
        <Stairs s={STAIR2} dir={1} />
        <Railing x0={-5.45} z0={-3.6} x1={-5.45} z1={maxZ - 0.2} y={F2} />
        <Floor2 />
        <Facade />
      </group>

      {/* —— 屋顶露台 —— */}
      <group visible={showRoof}>
        <Slab y={RF} holes="roof" />
        <Railing x0={minX + 0.1} z0={minZ + 0.1} x1={maxX - 0.1} z1={minZ + 0.1} y={RF} />
        <Railing x0={minX + 0.1} z0={maxZ - 0.1} x1={maxX - 0.1} z1={maxZ - 0.1} y={RF} />
        <Railing x0={minX + 0.1} z0={minZ + 0.1} x1={minX + 0.1} z1={maxZ - 0.1} y={RF} />
        <Railing x0={maxX - 0.1} z0={minZ + 0.1} x1={maxX - 0.1} z1={maxZ - 0.1} y={RF} />
        <Railing x0={5.45} z0={minZ + 0.1} x1={5.45} z1={3.6} y={RF} />
        <Roof />
      </group>

      <group visible={zone === 'outdoor'}>
        <Awning />
      </group>
    </group>
  )
}

function Foundation() {
  const wood = woodFloorTexture()
  return (
    <group>
      <B p={[0, -0.15, 0]} s={[W + 0.8, 0.3, Dp + 0.8]} c="#3a3445" />
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.015, 0]} receiveShadow>
        <planeGeometry args={[W - 0.2, Dp - 0.2]} />
        <meshStandardMaterial map={wood} roughness={0.75} />
      </mesh>
      {/* 门口地垫 + 台阶 */}
      <B p={[0, 0.03, maxZ + 0.7]} s={[2.4, 0.06, 1.1]} c={PALETTE.pinkDeep} o={{ r: 1 }} />
    </group>
  )
}

/** 楼板（带楼梯洞） */
function Slab({ y, holes }: { y: number; holes: 'f2' | 'roof' }) {
  const t = 0.22
  const rects =
    holes === 'f2'
      ? [
          [-5.5, maxX, minZ, maxZ],
          [minX, -5.5, minZ, -4],
        ]
      : [
          [minX, 5.5, minZ, maxZ],
          [5.5, maxX, 4, maxZ],
        ]
  const wood = useMemo(() => {
    const tex = woodFloorTexture().clone()
    tex.needsUpdate = true
    return tex
  }, [])
  return (
    <group>
      {rects.map(([x0, x1, z0, z1], i) => (
        <group key={i}>
          <B p={[(x0 + x1) / 2, y - t / 2 - 0.01, (z0 + z1) / 2]} s={[x1 - x0, t, z1 - z0]} c={holes === 'roof' ? '#4a4560' : '#efe6d8'} />
          {holes === 'f2' && (
            <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, y + 0.002, (z0 + z1) / 2]} receiveShadow>
              <planeGeometry args={[x1 - x0, z1 - z0]} />
              <meshStandardMaterial map={wood} color="#d8c0a8" roughness={0.8} />
            </mesh>
          )}
          {holes === 'roof' && (
            <mesh rotation-x={-Math.PI / 2} position={[(x0 + x1) / 2, y + 0.002, (z0 + z1) / 2]} receiveShadow>
              <planeGeometry args={[x1 - x0, z1 - z0]} />
              <meshStandardMaterial color="#5b556e" roughness={0.95} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  )
}

/** 阶梯外观（碰撞是平滑斜坡） */
function Stairs({ s, dir }: { s: StairDef; dir: 1 | -1 }) {
  const n = 12
  const len = s.maxZ - s.minZ
  const rise = s.y1 - s.y0
  const cx = (s.minX + s.maxX) / 2
  const w = s.maxX - s.minX
  return (
    <group>
      {[...Array(n)].map((_, i) => {
        const k = i + 1
        const h = (rise * k) / n
        const zStart = dir < 0 ? s.maxZ - (len * i) / n : s.minZ + (len * i) / n
        const zc = zStart + (dir * len) / n / 2
        return (
          <group key={i}>
            <B p={[cx, s.y0 + h / 2, zc]} s={[w, h, len / n + 0.01]} c={i % 2 ? '#a8714f' : '#9a6646'} />
            <B p={[cx, s.y0 + h + 0.015, zc]} s={[w + 0.04, 0.03, len / n + 0.02]} c={PALETTE.cream} shadow={false} />
          </group>
        )
      })}
      {/* 扶手 */}
      {[s.minX + 0.05, s.maxX - 0.05].map((x, i) => {
        const angle = Math.atan2(rise, len)
        const mid = (s.y0 + s.y1) / 2 + 0.9
        return (
          <mesh key={i} position={[x, mid, (s.minZ + s.maxZ) / 2]} rotation-x={-dir * angle} castShadow>
            <boxGeometry args={[0.06, 0.06, Math.hypot(len, rise)]} />
            <meshStandardMaterial color={PALETTE.ink} metalness={0.5} roughness={0.4} />
          </mesh>
        )
      })}
    </group>
  )
}

/** 栏杆：横杆 + 立柱 */
export function Railing({ x0, z0, x1, z1, y, h = 0.95 }: { x0: number; z0: number; x1: number; z1: number; y: number; h?: number }) {
  const len = Math.hypot(x1 - x0, z1 - z0)
  const ang = Math.atan2(z1 - z0, x1 - x0)
  const n = Math.max(2, Math.round(len / 0.9))
  return (
    <group>
      <mesh position={[(x0 + x1) / 2, y + h, (z0 + z1) / 2]} rotation-y={-ang} castShadow>
        <boxGeometry args={[len, 0.07, 0.1]} />
        <meshStandardMaterial color={PALETTE.silver} metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[(x0 + x1) / 2, y + h * 0.5, (z0 + z1) / 2]} rotation-y={-ang}>
        <boxGeometry args={[len, 0.04, 0.04]} />
        <meshStandardMaterial color={PALETTE.silverDeep} metalness={0.6} roughness={0.35} />
      </mesh>
      {[...Array(n + 1)].map((_, i) => {
        const t = i / n
        return (
          <mesh key={i} position={[x0 + (x1 - x0) * t, y + h / 2, z0 + (z1 - z0) * t]} castShadow>
            <boxGeometry args={[0.06, h, 0.06]} />
            <meshStandardMaterial color={PALETTE.ink} metalness={0.4} roughness={0.5} />
          </mesh>
        )
      })}
    </group>
  )
}

/** 正面招牌（NO AERI NO LIFE / 10.30 HAPPY GISELLE DAY） */
function Facade() {
  const sign = signTexture()
  return (
    <group position={[0, F2 + 1.65, maxZ + 0.2]}>
      <B p={[0, 0, -0.06]} s={[5.6, 1.9, 0.1]} c={PALETTE.ink} o={{ m: 0.5, r: 0.4 }} />
      <mesh position-z={0.01}>
        <planeGeometry args={[5.4, 1.69]} />
        <meshStandardMaterial map={sign} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={0.85} toneMapped={false} />
      </mesh>
      {/* 两盏射灯 */}
      {[-2, 2].map((x) => (
        <group key={x} position={[x, 1.1, 0.3]}>
          <B s={[0.1, 0.1, 0.5]} c={PALETTE.ink} p={[0, 0, -0.2]} />
          <mesh>
            <sphereGeometry args={[0.1, 12, 8]} />
            <meshStandardMaterial color="#fff" emissive={PALETTE.warm} emissiveIntensity={3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** 粉银条纹遮阳棚 + 门口小黑板 */
function Awning() {
  const stripes = useMemo(() => {
    const t = stripeTexture('#f7c3d3', '#f4f2f8', 10).clone()
    t.needsUpdate = true
    t.wrapS = THREE.RepeatWrapping
    t.repeat.set(3, 1)
    return t
  }, [])
  const board = boardTexture(['10.30', 'HAPPY', 'GISELLE', 'DAY 🌙'], { key: 'chalk', size: 70, w: 384, h: 512 })
  return (
    <group>
      {[
        [-4.9, 3.2],
        [4.9, 3.2],
        [0, 3.4],
      ].map(([x, w], i) => (
        <group key={i} position={[x, 3.05, maxZ + 0.75]}>
          <mesh rotation-x={0.5} castShadow>
            <boxGeometry args={[w, 0.05, 1.5]} />
            <meshStandardMaterial map={stripes} roughness={0.9} />
          </mesh>
          {/* 波浪边 */}
          {[...Array(Math.round(w / 0.4))].map((_, k, arr) => (
            <mesh key={k} position={[-w / 2 + 0.2 + k * (w / arr.length), -0.38, 0.66]} rotation-x={Math.PI / 2}>
              <cylinderGeometry args={[0.2, 0.2, 0.04, 12, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color={k % 2 ? '#f4f2f8' : '#f7c3d3'} side={THREE.DoubleSide} />
            </mesh>
          ))}
        </group>
      ))}
      {/* A 字小黑板 */}
      <group position={[2.6, 0, maxZ + 2.0]} rotation-y={-0.35}>
        <mesh position={[0, 0.62, 0.12]} rotation-x={-0.18} castShadow>
          <boxGeometry args={[0.8, 1.15, 0.05]} />
          <meshStandardMaterial color={PALETTE.wood} />
        </mesh>
        <mesh position={[0, 0.64, 0.155]} rotation-x={-0.18}>
          <planeGeometry args={[0.68, 0.95]} />
          <meshStandardMaterial map={board} />
        </mesh>
        <mesh position={[0, 0.62, -0.12]} rotation-x={0.18} castShadow>
          <boxGeometry args={[0.8, 1.15, 0.05]} />
          <meshStandardMaterial color={PALETTE.wood} />
        </mesh>
      </group>
      {/* 门口两盆南瓜灯 & 盆栽 */}
      {[-2.2, 2.0].map((x, i) => (
        <group key={i} position={[x, 0, maxZ + 0.7]}>
          <mesh position-y={0.22} scale={[1, 0.8, 1]} castShadow>
            <sphereGeometry args={[0.28, 14, 10]} />
            <meshStandardMaterial color="#e0782f" emissive="#ff8a2a" emissiveIntensity={0.35} roughness={0.7} />
          </mesh>
          <mesh position-y={0.46}>
            <cylinderGeometry args={[0.03, 0.04, 0.12]} />
            <meshStandardMaterial color="#4a6b2f" />
          </mesh>
        </group>
      ))}
    </group>
  )
}
