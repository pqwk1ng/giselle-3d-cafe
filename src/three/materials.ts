import * as THREE from 'three'

const cache = new Map<string, THREE.Material>()

/** 共享材质缓存：同色同参数复用同一个材质，减少移动端 shader 切换 */
export function mat(color: string, o: { r?: number; m?: number; e?: string; ei?: number; op?: number } = {}) {
  const key = `${color}|${o.r ?? 0.8}|${o.m ?? 0}|${o.e ?? ''}|${o.ei ?? 0}|${o.op ?? 1}`
  let m = cache.get(key)
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: o.r ?? 0.8,
      metalness: o.m ?? 0,
      emissive: o.e ? new THREE.Color(o.e) : undefined,
      emissiveIntensity: o.ei ?? 0,
      transparent: (o.op ?? 1) < 1,
      opacity: o.op ?? 1,
      depthWrite: (o.op ?? 1) >= 1,
    })
    cache.set(key, m)
  }
  return m
}

export const box = new THREE.BoxGeometry(1, 1, 1)
export const cyl = new THREE.CylinderGeometry(1, 1, 1, 20)
export const sphere = new THREE.SphereGeometry(1, 24, 16)
