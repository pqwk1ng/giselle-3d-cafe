import { CAFE, PALETTE } from '../../data/constants'
import { boardTexture } from '../textures'
import { B, C, S } from './prims'
import { Plant } from './Floor1'

const F2 = CAFE.floor2

/** 二楼：RIKI 回忆照片墙（带空位）、月光紫 POST 邮筒、木桌 */
export function Floor2() {
  return (
    <group>
      <PhotoWall />
      <Mailbox />
      <Desk />
      <Sofa />
      <Plant p={[-4.6, F2, -5.3]} />
      <Plant p={[7.3, F2, 5.3]} />
      <mesh position={[0, F2 + 3.1, 0]}>
        <sphereGeometry args={[0.16, 16, 12]} />
        <meshStandardMaterial color="#fff" emissive={PALETTE.warm} emissiveIntensity={3} />
      </mesh>
      <pointLight position={[0, F2 + 2.8, -1]} color={PALETTE.warm} intensity={18} distance={12} decay={2} />
    </group>
  )
}

const PHOTO_COLORS = ['#f7c3d3', '#e9e6ff', '#ffe2b8', '#cfe3ff', '#f4b6c8', '#d8cfee']

function PhotoWall() {
  const title = boardTexture(["RIKI's MEMORIES"], { key: 'riki', w: 768, h: 128, size: 72, bg: '#efe6d8', fg: '#6f63c4' })
  const z = CAFE.minZ + CAFE.wallT / 2 + 0.03
  // 3×4 网格：前 5 个“已贴照片”，其余为可点击挂载的空位（第二阶段接入）
  const slots = [...Array(12)].map((_, i) => ({ col: i % 4, row: Math.floor(i / 4), filled: i < 5 }))
  return (
    <group position={[-1.5, F2, z]}>
      <B p={[0, 1.75, 0]} s={[4.4, 2.6, 0.04]} c="#c9a98a" o={{ r: 1 }} />
      <mesh position={[0, 3.15, 0.03]}>
        <planeGeometry args={[2.6, 0.43]} />
        <meshStandardMaterial map={title} />
      </mesh>
      {/* 挂绳 */}
      {[0, 1, 2].map((r) => (
        <B key={r} p={[0, 2.62 - r * 0.78, 0.04]} s={[4.1, 0.015, 0.015]} c="#f6efe4" shadow={false} />
      ))}
      {slots.map((s, i) => {
        const x = -1.5 + s.col * 1.0
        const y = 2.3 - s.row * 0.78
        return (
          <group key={i} position={[x, y, 0.05]} rotation-z={((i * 37) % 9) / 60 - 0.07}>
            {s.filled ? (
              <>
                <B s={[0.56, 0.62, 0.02]} c="#ffffff" shadow={false} />
                <B p={[0, 0.05, 0.012]} s={[0.46, 0.44, 0.01]} c={PHOTO_COLORS[i % 6]} o={{ e: PHOTO_COLORS[i % 6], ei: 0.15 }} shadow={false} />
              </>
            ) : (
              <>
                {/* 空位：粉色虚线感的小框 */}
                {[
                  [0, 0.3, 0.56, 0.03],
                  [0, -0.3, 0.56, 0.03],
                  [-0.27, 0, 0.03, 0.6],
                  [0.27, 0, 0.03, 0.6],
                ].map(([px, py, sx, sy], k) => (
                  <B key={k} p={[px, py, 0]} s={[sx, sy, 0.015]} c={PALETTE.pink} o={{ e: PALETTE.pink, ei: 0.4 }} shadow={false} />
                ))}
                <S p={[0, 0, 0]} s={[0.05, 0.05, 0.02]} c={PALETTE.pink} shadow={false} />
              </>
            )}
            {/* 小夹子 */}
            <B p={[0, 0.33, 0.01]} s={[0.05, 0.1, 0.03]} c={PALETTE.wood} shadow={false} />
          </group>
        )
      })}
    </group>
  )
}

function Mailbox() {
  const post = boardTexture(['POST'], { key: 'post', w: 256, h: 96, size: 72, bg: '#8e82e0', fg: '#ffffff' })
  return (
    <group position={[3.2, F2, -5.4]}>
      <C p={[0, 0.55, 0]} s={[0.12, 1.1, 0.12]} c={PALETTE.ink} />
      <C p={[0, 1.25, 0]} s={[0.38, 0.7, 0.38]} c="#9c8ff0" o={{ r: 0.45, m: 0.2 }} />
      <S p={[0, 1.6, 0]} s={[0.38, 0.22, 0.38]} c="#9c8ff0" o={{ r: 0.45, m: 0.2 }} />
      <B p={[0, 1.38, 0.37]} s={[0.36, 0.05, 0.06]} c={PALETTE.ink} />
      <mesh position={[0, 1.15, 0.385]}>
        <planeGeometry args={[0.46, 0.17]} />
        <meshStandardMaterial map={post} emissive="#ffffff" emissiveMap={post} emissiveIntensity={0.4} />
      </mesh>
      <S p={[0, 1.86, 0]} s={[0.06, 0.06, 0.06]} c={PALETTE.moon} o={{ e: PALETTE.moon, ei: 2 }} shadow={false} />
    </group>
  )
}

function Desk() {
  return (
    <group position={[0, F2, 0]}>
      <B p={[0, 0.8, 0]} s={[4.0, 0.08, 1.8]} c="#9a6646" o={{ r: 0.6 }} />
      {[
        [-1.85, -0.8],
        [1.85, -0.8],
        [-1.85, 0.8],
        [1.85, 0.8],
      ].map(([x, z], i) => (
        <B key={i} p={[x, 0.4, z]} s={[0.1, 0.8, 0.1]} c="#5b3a28" />
      ))}
      {/* 信纸 + 台灯 */}
      {[-1.0, -0.2, 0.7].map((x, i) => (
        <B key={i} p={[x, 0.85, 0.1 * i]} s={[0.42, 0.01, 0.3]} c={i === 1 ? PALETTE.pink : '#fffaf1'} rotation-y={i * 0.2 - 0.2} shadow={false} />
      ))}
      <group position={[1.5, 0.84, -0.5]}>
        <C p={[0, 0.02, 0]} s={[0.14, 0.04, 0.14]} c={PALETTE.ink} />
        <C p={[0, 0.25, 0]} s={[0.02, 0.45, 0.02]} c={PALETTE.ink} />
        <mesh position-y={0.5}>
          <coneGeometry args={[0.18, 0.2, 16, 1, true]} />
          <meshStandardMaterial color={PALETTE.cream} emissive={PALETTE.warm} emissiveIntensity={0.6} side={2} />
        </mesh>
      </group>
      {[-1.2, 0, 1.2].flatMap((x) =>
        [-1.3, 1.3].map((z) => (
          <group key={`${x}${z}`} position={[x, 0, z]}>
            <C p={[0, 0.45, 0]} s={[0.24, 0.07, 0.24]} c={z > 0 ? PALETTE.lavender : PALETTE.pink} />
            <C p={[0, 0.22, 0]} s={[0.035, 0.44, 0.035]} c={PALETTE.ink} />
          </group>
        )),
      )}
    </group>
  )
}

function Sofa() {
  return (
    <group position={[-2.8, F2, 5.2]}>
      <B p={[0, 0.25, 0]} s={[2.4, 0.5, 0.8]} c="#b9aee6" o={{ r: 1 }} />
      <B p={[0, 0.65, 0.3]} s={[2.4, 0.6, 0.2]} c="#a99cf0" o={{ r: 1 }} />
      <S p={[-0.7, 0.62, 0.05]} s={[0.22, 0.22, 0.1]} c={PALETTE.pink} />
      <S p={[0.6, 0.62, 0.05]} s={[0.22, 0.22, 0.1]} c={PALETTE.cream} />
    </group>
  )
}
