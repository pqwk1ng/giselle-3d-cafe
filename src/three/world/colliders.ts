import { CAFE } from '../../data/constants'

/** 轴对齐墙体 / 家具碰撞盒（带竖直范围，支持多层） */
export interface WallBox {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  minY: number
  maxY: number
}

/** 可站立表面：矩形范围 + 高度函数（楼梯用斜坡） */
export interface Surface {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
  h: (x: number, z: number) => number
}

const { minX, maxX, minZ, maxZ, floor2: F2, roof: RF, wallT: T, doorHalf: D } = CAFE

// —— 楼梯布局 ——
// 一楼 → 二楼：西侧，沿 -Z 方向上升
export interface StairDef { minX: number; maxX: number; minZ: number; maxZ: number; y0: number; y1: number }
export const STAIR1: StairDef = { minX: -7.7, maxX: -5.7, minZ: -4, maxZ: 4, y0: 0, y1: F2 }
// 二楼 → 屋顶：东侧，沿 +Z 方向上升
export const STAIR2: StairDef = { minX: 5.7, maxX: 7.7, minZ: -4, maxZ: 4, y0: F2, y1: RF }

export const SURFACES: Surface[] = [
  // 地面（户外 + 一楼）
  { minX: -60, maxX: 60, minZ: -60, maxZ: 60, h: () => 0 },
  // 二楼楼板（扣掉西侧楼梯洞）
  { minX: -5.5, maxX: maxX, minZ: minZ, maxZ: maxZ, h: () => F2 },
  { minX: minX, maxX: -5.5, minZ: minZ, maxZ: -4, h: () => F2 },
  // 屋顶露台（扣掉东侧楼梯洞）
  { minX: minX, maxX: 5.5, minZ: minZ, maxZ: maxZ, h: () => RF },
  { minX: 5.5, maxX: maxX, minZ: 4, maxZ: maxZ, h: () => RF },
  // 楼梯斜坡
  {
    ...STAIR1,
    h: (_x, z) => STAIR1.y0 + ((STAIR1.maxZ - z) / (STAIR1.maxZ - STAIR1.minZ)) * (STAIR1.y1 - STAIR1.y0),
  },
  {
    ...STAIR2,
    h: (_x, z) => STAIR2.y0 + ((z - STAIR2.minZ) / (STAIR2.maxZ - STAIR2.minZ)) * (STAIR2.y1 - STAIR2.y0),
  },
]

const box = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number): WallBox => ({
  minX: Math.min(x0, x1),
  maxX: Math.max(x0, x1),
  minZ: Math.min(z0, z1),
  maxZ: Math.max(z0, z1),
  minY: y0,
  maxY: y1,
})

export const WALLS: WallBox[] = [
  // —— 外墙：一二楼 ——
  box(minX, maxX, minZ - T / 2, minZ + T / 2, 0, RF), // 北（后）
  box(minX - T / 2, minX + T / 2, minZ, maxZ, 0, RF), // 西
  box(maxX - T / 2, maxX + T / 2, minZ, maxZ, 0, RF), // 东
  box(minX, -D, maxZ - T / 2, maxZ + T / 2, 0, F2), // 南（前）门左
  box(D, maxX, maxZ - T / 2, maxZ + T / 2, 0, F2), // 南 门右
  box(minX, maxX, maxZ - T / 2, maxZ + T / 2, F2, RF), // 南 二楼
  // —— 屋顶护栏（足够高，跳不过去）——
  box(minX, maxX, minZ - 0.1, minZ + 0.1, RF, RF + 3),
  box(minX, maxX, maxZ - 0.1, maxZ + 0.1, RF, RF + 3),
  box(minX - 0.1, minX + 0.1, minZ, maxZ, RF, RF + 3),
  box(maxX - 0.1, maxX + 0.1, minZ, maxZ, RF, RF + 3),
  // 二楼楼梯洞护栏
  box(-5.55, -5.35, -3.6, maxZ, F2, F2 + 3),
  // 屋顶楼梯洞护栏
  box(5.35, 5.55, minZ, 3.6, RF, RF + 3),
  // 楼梯下方封挡（防止钻到楼梯底下）
  box(-5.75, -5.62, -4, 2, 0, 0.9),
  box(minX, -5.62, -4.1, -3.9, 0, F2 - 0.1),
  box(5.62, 5.75, -2, 4, F2, F2 + 0.9),
  box(5.62, maxX, 3.9, 4.1, F2, RF - 0.1),
  // —— 一楼家具 ——
  box(-3.4, 3.4, -4.4, -3.4, 0, 1.15), // 吧台
  box(-2.6, 2.6, -5.9, -5.2, 0, 2.6), // 后柜
  box(3.6, 5.8, 2.0, 4.2, 0, 2.9), // 四格拍贴机（前方开口由视觉表达，碰撞整体）
  box(-4.9, -3.7, 1.6, 2.8, 0, 0.8), // 桌 1
  box(-1.2, 0.0, 1.8, 3.0, 0, 0.8), // 桌 2
  box(4.6, 7.7, -2.6, -1.4, 0, 1.2), // 甜点柜
  // —— 二楼家具 ——
  box(-2.0, 2.0, -0.9, 0.9, F2, F2 + 0.85), // 木桌
  box(2.8, 3.6, -5.8, -5.0, F2, F2 + 1.6), // 邮筒
  // —— 屋顶 ——
  box(-3.6, -2.4, -1.6, -0.4, RF, RF + 0.75), // 赏月桌
]

// 户外静态障碍（树干、许愿树、路灯），在 Outdoor 中同步使用
export const WISH_TREE_POS: [number, number, number] = [5.5, 0, 11]

export interface Prop {
  x: number
  z: number
  r: number
}
function rand(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}
// 程序化生成秋天的树（避开小路与咖啡馆）
export const TREES: (Prop & { s: number; c: number; rot: number })[] = (() => {
  const r = rand(1030)
  const out: (Prop & { s: number; c: number; rot: number })[] = []
  let tries = 0
  while (out.length < 34 && tries < 800) {
    tries++
    const x = (r() - 0.5) * 70
    const z = (r() - 0.5) * 70
    if (Math.abs(x) < 3.6 && z > 4) continue // 小路
    if (x > minX - 4 && x < maxX + 4 && z > minZ - 4 && z < maxZ + 6) continue // 咖啡馆
    if (Math.hypot(x - WISH_TREE_POS[0], z - WISH_TREE_POS[2]) < 5) continue
    if (Math.hypot(x, z) > 34) continue
    if (out.some((t) => Math.hypot(t.x - x, t.z - z) < 4)) continue
    out.push({ x, z, r: 0.45, s: 0.8 + r() * 0.7, c: Math.floor(r() * 3), rot: r() * Math.PI * 2 })
  }
  return out
})()

export const LAMPS: Prop[] = [-1, 1].flatMap((side) =>
  [10, 17, 24, 31].map((z) => ({ x: side * 2.7, z: z + (side > 0 ? 3.5 : 0), r: 0.2 })),
)

for (const t of [...TREES, ...LAMPS, { x: WISH_TREE_POS[0], z: WISH_TREE_POS[2], r: 0.9 }]) {
  WALLS.push(box(t.x - t.r, t.x + t.r, t.z - t.r, t.z + t.r, 0, 6))
}

export const WORLD_RADIUS = 36

/** 找到脚下最高、且不高于 (y + 容差) 的可站立面 */
export function groundAt(x: number, z: number, y: number, stepUp = 0.5): number {
  let best = -Infinity
  for (const s of SURFACES) {
    if (x < s.minX || x > s.maxX || z < s.minZ || z > s.maxZ) continue
    const h = s.h(x, z)
    if (h <= y + stepUp && h > best) best = h
  }
  return best === -Infinity ? 0 : best
}

/** 圆柱体玩家与墙体碰撞：在 XZ 平面把玩家推出盒子 */
export function resolveWalls(p: { x: number; y: number; z: number }, radius: number, height: number) {
  for (const w of WALLS) {
    if (p.y >= w.maxY - 0.05 || p.y + height <= w.minY) continue
    const cx = Math.max(w.minX, Math.min(p.x, w.maxX))
    const cz = Math.max(w.minZ, Math.min(p.z, w.maxZ))
    const dx = p.x - cx
    const dz = p.z - cz
    const d2 = dx * dx + dz * dz
    if (d2 >= radius * radius) continue
    if (d2 > 1e-8) {
      const d = Math.sqrt(d2)
      const push = radius - d
      p.x += (dx / d) * push
      p.z += (dz / d) * push
    } else {
      // 中心落在盒内：沿最短轴推出
      const l = p.x - w.minX + radius
      const r = w.maxX - p.x + radius
      const b = p.z - w.minZ + radius
      const f = w.maxZ - p.z + radius
      const m = Math.min(l, r, b, f)
      if (m === l) p.x -= l
      else if (m === r) p.x += r
      else if (m === b) p.z -= b
      else p.z += f
    }
  }
  const d = Math.hypot(p.x, p.z)
  if (d > WORLD_RADIUS) {
    p.x *= WORLD_RADIUS / d
    p.z *= WORLD_RADIUS / d
  }
}

export function isInsideCafe(x: number, z: number) {
  return x > minX && x < maxX && z > minZ && z < maxZ
}
