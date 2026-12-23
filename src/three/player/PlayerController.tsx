import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { CAFE } from '../../data/constants'
import { cam, input, moveVector, player } from '../../store/runtime'
import { useGame, type Zone } from '../../store/useGame'
import { groundAt, isInsideCafe, resolveWalls } from '../world/colliders'
import { findNearby, triggerInteract } from '../interact'
import { CatAvatar } from './CatAvatar'

const WALK = 4.4
const GRAVITY = -24
const JUMP_V = 7.6
const RADIUS = 0.33
const HEIGHT = 1.1

const buildingBox = new THREE.Box3(
  new THREE.Vector3(CAFE.minX - 0.2, -1, CAFE.minZ - 0.2),
  new THREE.Vector3(CAFE.maxX + 0.2, CAFE.roof + 0.2, CAFE.maxZ + 0.2),
)

export function PlayerController() {
  const group = useRef<THREE.Group>(null!)
  const mv = useRef(new THREE.Vector2())
  const tmp = useRef({
    wish: new THREE.Vector3(),
    target: new THREE.Vector3(),
    camPos: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    ray: new THREE.Ray(),
    hit: new THREE.Vector3(),
    lookAt: new THREE.Vector3(),
    first: true,
    frame: 0,
  })

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 1 / 30)
    const T = tmp.current
    const p = player.pos

    // —— 移动（相对相机方向）——
    const m = moveVector(mv.current)
    const fx = -Math.sin(cam.yaw)
    const fz = -Math.cos(cam.yaw)
    const rx = Math.cos(cam.yaw)
    const rz = -Math.sin(cam.yaw)
    T.wish.set(rx * m.x + fx * m.y, 0, rz * m.x + fz * m.y).multiplyScalar(WALK)
    const accel = player.grounded ? 14 : 5
    player.vel.x = THREE.MathUtils.damp(player.vel.x, T.wish.x, accel, dt)
    player.vel.z = THREE.MathUtils.damp(player.vel.z, T.wish.z, accel, dt)
    player.speed = Math.hypot(player.vel.x, player.vel.z)
    if (m.lengthSq() > 0.01) {
      const targetHeading = Math.atan2(T.wish.x, T.wish.z)
      let diff = targetHeading - player.heading
      diff = Math.atan2(Math.sin(diff), Math.cos(diff))
      player.heading += diff * Math.min(1, dt * 12)
    }

    // —— 跳跃 & 重力 ——
    if (input.jumpQueued) {
      input.jumpQueued = false
      if (player.grounded) {
        player.vel.y = JUMP_V
        player.grounded = false
      }
    }
    p.x += player.vel.x * dt
    p.z += player.vel.z * dt
    resolveWalls(p, RADIUS, HEIGHT)

    const g = groundAt(p.x, p.z, p.y)
    if (player.grounded && player.vel.y <= 0 && p.y - g < 0.55) {
      p.y = g // 贴地（下楼梯不会“飘”）
      player.vel.y = 0
    } else {
      player.vel.y += GRAVITY * dt
      p.y += player.vel.y * dt
      const g2 = groundAt(p.x, p.z, Math.max(p.y, g))
      if (p.y <= g2) {
        p.y = g2
        player.vel.y = 0
        player.grounded = true
      } else {
        player.grounded = false
      }
    }

    group.current.position.copy(p)
    group.current.rotation.y = player.heading

    // —— 第三人称相机 ——
    T.target.set(p.x, p.y + 1.25, p.z)
    const inside = isInsideCafe(p.x, p.z)
    let dist = inside ? Math.min(cam.dist, 8) : cam.dist
    T.dir.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch))
    if (!inside) {
      // 在户外时避免相机穿进建筑
      T.ray.set(T.target, T.dir)
      if (T.ray.intersectBox(buildingBox, T.hit)) {
        const d = T.hit.distanceTo(T.target)
        if (d < dist) dist = Math.max(1.6, d - 0.3)
      }
    }
    T.camPos.copy(T.target).addScaledVector(T.dir, dist)
    if (T.camPos.y < 0.4) T.camPos.y = 0.4
    if (T.first) {
      camera.position.copy(T.camPos)
      T.first = false
    } else {
      camera.position.lerp(T.camPos, 1 - Math.exp(-dt * 9))
    }
    T.lookAt.lerp(T.target, T.frame === 0 ? 1 : 1 - Math.exp(-dt * 14))
    camera.lookAt(T.lookAt)

    // —— 区域与互动（每几帧检测一次即可）——
    T.frame++
    if (T.frame % 6 === 0) {
      const st = useGame.getState()
      let zone: Zone = 'outdoor'
      if (inside) zone = p.y < CAFE.floor2 - 0.3 ? 'floor1' : p.y < CAFE.roof - 0.3 ? 'floor2' : 'roof'
      st.setZone(zone)
      const near = findNearby()
      st.setNearby(near ? { id: near.id, label: near.label, hint: near.hint } : null)
    }
    if (input.interactQueued) {
      input.interactQueued = false
      const near = findNearby()
      if (near) triggerInteract(near.id)
    }
  })

  return (
    <group ref={group}>
      <CatAvatar />
    </group>
  )
}
