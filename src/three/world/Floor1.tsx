import { useMemo } from 'react'
import * as THREE from 'three'
import { PALETTE } from '../../data/constants'
import { useGame } from '../../store/useGame'
import { boardTexture, glowTexture } from '../textures'
import { B, C, S } from './prims'
import { MoonClerk, PuppyClerk } from './NPC'

/** 一楼：甜品咖啡吧台、两位 Q 版店员、打卡小票机、带帘子的 4 CUTS 拍贴机 */
export function Floor1() {
  const quality = useGame((s) => s.quality)
  return (
    <group>
      <Bar />
      <MoonClerk position={[-1.3, 0.3, -4.8]} />
      <PuppyClerk position={[1.3, 0.3, -4.8]} />
      <TicketMachine />
      <PhotoBooth />
      <DessertCase />
      <Table x={-4.3} z={2.2} />
      <Table x={-0.6} z={2.4} />
      <Rug />
      <Plant p={[-7.3, 0, 5.3]} />
      <Plant p={[7.3, 0, 5.3]} />
      <Plant p={[-7.3, 0, -5.3]} />
      <Pendant p={[-1.8, 3.0, -2.6]} />
      <Pendant p={[1.8, 3.0, -2.6]} />
      <Pendant p={[-2.4, 3.0, 2.3]} />
      <pointLight position={[0, 2.8, -1.5]} color={PALETTE.warm} intensity={22} distance={12} decay={2} />
      {quality === 'hd' && <pointLight position={[-2.5, 2.8, 3]} color={PALETTE.warm} intensity={14} distance={9} decay={2} />}
    </group>
  )
}

function Bar() {
  const menu = boardTexture(['MENU', '🌙 Moonlight Latte', 'Dopamine Ade', 'Aeri Americano', '10.30 Cake'], {
    key: 'menu',
    w: 640,
    h: 420,
    size: 52,
    bg: '#1f1d2b',
    fg: '#f6efe4',
  })
  return (
    <group>
      {/* 吧台主体 */}
      <B p={[0, 0.55, -3.9]} s={[6.8, 1.1, 1.0]} c="#6d4a37" />
      <B p={[0, 1.13, -3.85]} s={[7.0, 0.07, 1.15]} c={PALETTE.cream} o={{ r: 0.35 }} />
      {/* 吧台前粉色竖条装饰 */}
      {[...Array(13)].map((_, i) => (
        <B key={i} p={[-3.0 + i * 0.5, 0.55, -3.38]} s={[0.05, 0.9, 0.04]} c={PALETTE.pink} shadow={false} />
      ))}
      {/* 店员踏台 */}
      <B p={[0, 0.15, -4.8]} s={[5.0, 0.3, 0.7]} c="#4b3426" />
      {/* 后柜 + 层架 */}
      <B p={[0, 0.5, -5.55]} s={[5.2, 1.0, 0.7]} c="#5b3a28" />
      <B p={[0, 1.02, -5.55]} s={[5.3, 0.05, 0.75]} c={PALETTE.cream} />
      {[1.6, 2.2].map((y) => (
        <B key={y} p={[0, y, -5.75]} s={[5.0, 0.05, 0.3]} c="#7a5038" />
      ))}
      {/* 层架上的杯子与罐子 */}
      {[...Array(10)].map((_, i) => (
        <C key={i} p={[-2.2 + i * 0.48, i % 2 ? 1.74 : 2.34, -5.72]} s={[0.09, 0.22, 0.09]} c={[PALETTE.pink, PALETTE.cream, PALETTE.lavender][i % 3]} />
      ))}
      {/* 咖啡机 */}
      <group position={[-1.9, 1.05, -5.5]}>
        <B p={[0, 0.3, 0]} s={[0.9, 0.6, 0.5]} c={PALETTE.silver} o={{ m: 0.8, r: 0.25 }} />
        <B p={[0, 0.65, 0]} s={[0.95, 0.1, 0.55]} c={PALETTE.ink} />
        <C p={[-0.2, 0.12, 0.3]} s={[0.05, 0.16, 0.05]} c={PALETTE.ink} />
        <C p={[0.2, 0.12, 0.3]} s={[0.05, 0.16, 0.05]} c={PALETTE.ink} />
      </group>
      {/* 吧台上的杯子与小蛋糕 */}
      <C p={[-2.6, 1.25, -3.8]} s={[0.1, 0.18, 0.1]} c="#ffffff" />
      <C p={[-0.2, 1.25, -3.8]} s={[0.1, 0.18, 0.1]} c={PALETTE.lavender} />
      <group position={[1.9, 1.17, -3.8]}>
        <C p={[0, 0.02, 0]} s={[0.3, 0.03, 0.3]} c={PALETTE.silver} o={{ m: 0.7, r: 0.3 }} />
        <C p={[0, 0.14, 0]} s={[0.2, 0.2, 0.2]} c="#fbe3ec" />
        <S p={[0, 0.27, 0]} s={[0.05, 0.05, 0.05]} c="#d9304a" />
      </group>
      {/* 菜单板 */}
      <mesh position={[0, 2.85, -5.86]}>
        <planeGeometry args={[2.6, 1.7]} />
        <meshStandardMaterial map={menu} emissive="#ffffff" emissiveMap={menu} emissiveIntensity={0.25} />
      </mesh>
    </group>
  )
}

function TicketMachine() {
  return (
    <group position={[3.0, 1.16, -3.9]}>
      <B p={[0, 0.25, 0]} s={[0.55, 0.5, 0.45]} c="#e9e6ff" o={{ r: 0.4 }} />
      <B p={[0, 0.52, 0]} s={[0.58, 0.06, 0.48]} c={PALETTE.lavenderDeep} />
      <B p={[0, 0.34, 0.23]} s={[0.36, 0.14, 0.02]} c="#1b1b24" o={{ e: '#a99cf0', ei: 1.2 }} />
      {/* 吐出的小票 */}
      <B p={[0, 0.1, 0.32]} s={[0.26, 0.02, 0.22]} c="#ffffff" rotation-x={0.3} />
      <S p={[0.18, 0.6, 0.1]} s={[0.05, 0.05, 0.05]} c={PALETTE.pink} o={{ e: PALETTE.pink, ei: 2 }} shadow={false} />
    </group>
  )
}

function PhotoBooth() {
  const sign = boardTexture(['4 CUTS'], { key: '4cuts', w: 512, h: 160, size: 96, bg: '#1b1b24', fg: '#f7c3d3' })
  return (
    <group position={[4.7, 0, 3.1]}>
      <B p={[0, 1.4, -0.1]} s={[2.2, 2.8, 2.0]} c="#f4f2f8" o={{ r: 0.5 }} />
      <B p={[0, 2.85, 0]} s={[2.3, 0.1, 2.3]} c={PALETTE.ink} />
      {/* 帘子：竖向褶皱 */}
      {[...Array(9)].map((_, i) => (
        <C key={i} p={[-0.8 + i * 0.2, 1.3, 1.02]} s={[0.12, 2.3, 0.06]} c={i % 2 ? PALETTE.pink : PALETTE.pinkDeep} o={{ r: 1 }} />
      ))}
      <B p={[0, 2.55, 1.05]} s={[2.0, 0.08, 0.08]} c={PALETTE.silver} o={{ m: 0.8, r: 0.3 }} />
      {/* 霓虹招牌 */}
      <mesh position={[0, 3.25, 0.4]}>
        <planeGeometry args={[1.8, 0.56]} />
        <meshStandardMaterial map={sign} emissive="#ffffff" emissiveMap={sign} emissiveIntensity={1.2} toneMapped={false} />
      </mesh>
      {/* 侧面样片 */}
      {[0, 1, 2, 3].map((i) => (
        <B key={i} p={[-1.12, 2.1 - i * 0.36, -0.1]} s={[0.02, 0.3, 0.42]} c={['#f7c3d3', '#e9e6ff', '#ffe2b8', '#d7dbe8'][i]} o={{ e: '#ffffff', ei: 0.15 }} shadow={false} />
      ))}
    </group>
  )
}

function DessertCase() {
  return (
    <group position={[6.15, 0, -2.0]}>
      <B p={[0, 0.45, 0]} s={[3.0, 0.9, 1.1]} c="#6d4a37" />
      <B p={[0, 1.05, 0]} s={[3.0, 0.3, 1.1]} c="#e8f4ff" o={{ op: 0.25, r: 0.05 }} shadow={false} />
      {[-1, 0, 1].map((i) => (
        <group key={i} position={[i * 0.9, 0.95, 0]}>
          <C p={[0, 0, 0]} s={[0.25, 0.02, 0.25]} c="#ffffff" />
          <C p={[0, 0.09, 0]} s={[0.18, 0.16, 0.18]} c={[PALETTE.pink, '#6b4a3a', PALETTE.lavender][i + 1]} />
        </group>
      ))}
    </group>
  )
}

function Table({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <C p={[0, 0.76, 0]} s={[0.62, 0.05, 0.62]} c={PALETTE.cream} />
      <C p={[0, 0.38, 0]} s={[0.06, 0.76, 0.06]} c={PALETTE.ink} o={{ m: 0.6, r: 0.4 }} />
      <C p={[0, 0.02, 0]} s={[0.3, 0.04, 0.3]} c={PALETTE.ink} />
      {[0, Math.PI].map((a, i) => (
        <group key={i} position={[Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95]}>
          <C p={[0, 0.45, 0]} s={[0.26, 0.08, 0.26]} c={i ? PALETTE.pink : PALETTE.lavender} />
          <C p={[0, 0.22, 0]} s={[0.04, 0.44, 0.04]} c={PALETTE.ink} />
        </group>
      ))}
      <C p={[0.1, 0.86, 0.05]} s={[0.07, 0.14, 0.07]} c="#ffffff" />
    </group>
  )
}

function Rug() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[-2.2, 0.025, 2.3]} receiveShadow>
      <circleGeometry args={[2.4, 40]} />
      <meshStandardMaterial color="#cfc3ea" roughness={1} />
    </mesh>
  )
}

export function Plant({ p }: { p: [number, number, number] }) {
  return (
    <group position={p}>
      <C p={[0, 0.25, 0]} s={[0.25, 0.5, 0.25]} c="#d8cfc4" />
      <S p={[0, 0.75, 0]} s={[0.42, 0.5, 0.42]} c="#4f7a52" o={{ r: 0.9 }} />
      <S p={[0.15, 1.05, 0.05]} s={[0.25, 0.3, 0.25]} c="#5f8c5f" o={{ r: 0.9 }} />
    </group>
  )
}

function Pendant({ p }: { p: [number, number, number] }) {
  const glow = useMemo(() => glowTexture('#ffcf8a'), [])
  return (
    <group position={p}>
      <C p={[0, 0.3, 0]} s={[0.01, 0.6, 0.01]} c={PALETTE.ink} shadow={false} />
      <mesh position-y={0} rotation-x={Math.PI}>
        <coneGeometry args={[0.28, 0.25, 20, 1, true]} />
        <meshStandardMaterial color={PALETTE.ink} side={THREE.DoubleSide} metalness={0.5} roughness={0.4} />
      </mesh>
      <S p={[0, -0.08, 0]} s={[0.1, 0.1, 0.1]} c="#fff" o={{ e: PALETTE.warm, ei: 3 }} shadow={false} />
      <sprite position-y={-0.1} scale={1.1}>
        <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.6} />
      </sprite>
    </group>
  )
}
