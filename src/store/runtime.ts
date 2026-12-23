import * as THREE from 'three'

/**
 * 每帧高频读写的输入 / 相机 / 玩家状态。
 * 放在普通可变对象里而不是 React state，避免 60fps 触发重渲染。
 */
export const input = {
  // 移动向量（-1..1），x: 右, y: 前。键盘与摇杆共同写入
  keys: { f: 0, b: 0, l: 0, r: 0 },
  stick: new THREE.Vector2(),
  jumpQueued: false,
  interactQueued: false,
}

export const cam = {
  yaw: 0, // 相机绕玩家的水平角（0 = 相机在玩家 +Z 侧，看向 -Z 的咖啡馆）
  pitch: 0.26, // 俯仰角（弧度）
  dist: 7,
  minDist: 3,
  maxDist: 13,
}

export const player = {
  pos: new THREE.Vector3(0, 0, 24),
  vel: new THREE.Vector3(),
  heading: Math.PI, // 朝向（弧度）
  grounded: true,
  speed: 0, // 当前水平速度，用于动画
}

export function moveVector(out: THREE.Vector2) {
  const k = input.keys
  out.set(k.r - k.l, k.f - k.b)
  out.add(input.stick)
  if (out.lengthSq() > 1) out.normalize()
  return out
}
