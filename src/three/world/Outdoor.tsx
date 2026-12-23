import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { PALETTE } from '../../data/constants'
import { LAMPS, TREES, WISH_TREE_POS } from './colliders'
import { crescentTexture, glowTexture } from '../textures'
import { useGame } from '../../store/useGame'

const LEAF_COLORS = [PALETTE.leafRed, PALETTE.leafOrange, PALETTE.leafGold]

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function Outdoor() {
  return (
    <group>
      <Ground />
      <Path />
      <Trees />
      <GroundLeaves />
      <FallingLeaves />
      <Lamps />
      <WishTree />
      <Fireflies />
    </group>
  )
}

function Ground() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[60, 48]} />
        <meshStandardMaterial color={PALETTE.grass} roughness={1} />
      </mesh>
      {/* 远处的小土丘，制造微缩“岛屿”感 */}
      {[...Array(10)].map((_, i) => {
        const a = (i / 10) * Math.PI * 2 + 0.3
        return (
          <mesh key={i} position={[Math.cos(a) * 42, -2, Math.sin(a) * 42]} scale={[9, 4 + (i % 3), 9]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color="#18231f" roughness={1} />
          </mesh>
        )
      })}
    </group>
  )
}

function Path() {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const stones = useMemo(() => {
    const r = rng(77)
    const out: { x: number; z: number; s: number; rot: number }[] = []
    for (let z = 6.6; z < 36; z += 0.85) {
      for (let k = 0; k < 3; k++) {
        out.push({ x: (k - 1) * 1.05 + (r() - 0.5) * 0.35, z: z + (r() - 0.5) * 0.3, s: 0.36 + r() * 0.16, rot: r() * 6 })
      }
    }
    return out
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const c = new THREE.Color()
    stones.forEach((s, i) => {
      q.setFromEuler(new THREE.Euler(0, s.rot, 0))
      m.compose(new THREE.Vector3(s.x, 0.03, s.z), q, new THREE.Vector3(s.s * 1.2, 1, s.s))
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set('#8f8a9c').offsetHSL(0, 0, (i % 5) * 0.02 - 0.04))
    })
    ref.current.instanceMatrix.needsUpdate = true
  }, [stones])
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 21]} receiveShadow>
        <planeGeometry args={[4.2, 30]} />
        <meshStandardMaterial color="#2c2a33" roughness={1} />
      </mesh>
      <instancedMesh ref={ref} args={[undefined, undefined, stones.length]} receiveShadow>
        <cylinderGeometry args={[1, 1, 0.06, 10]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
    </group>
  )
}

function Trees() {
  const trunks = useRef<THREE.InstancedMesh>(null!)
  const foliage = useRef<THREE.InstancedMesh>(null!)
  const blobs = useMemo(() => {
    const r = rng(9)
    return TREES.flatMap((t) =>
      [0, 1, 2, 3].map((k) => ({
        x: t.x + (k === 0 ? 0 : (r() - 0.5) * 1.6 * t.s),
        y: (2.4 + (k === 0 ? 0.9 : r() * 0.8)) * t.s,
        z: t.z + (k === 0 ? 0 : (r() - 0.5) * 1.6 * t.s),
        s: (k === 0 ? 1.45 : 0.9 + r() * 0.4) * t.s,
        c: LEAF_COLORS[(t.c + (k === 3 ? 1 : 0)) % 3],
      })),
    )
  }, [])
  useLayoutEffect(() => {
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const c = new THREE.Color()
    TREES.forEach((t, i) => {
      m.compose(new THREE.Vector3(t.x, 1.1 * t.s, t.z), q.setFromEuler(new THREE.Euler(0, t.rot, 0.04)), new THREE.Vector3(t.s, t.s, t.s))
      trunks.current.setMatrixAt(i, m)
    })
    blobs.forEach((b, i) => {
      m.compose(new THREE.Vector3(b.x, b.y, b.z), q.identity(), new THREE.Vector3(b.s, b.s * 0.9, b.s))
      foliage.current.setMatrixAt(i, m)
      foliage.current.setColorAt(i, c.set(b.c))
    })
    trunks.current.instanceMatrix.needsUpdate = true
    foliage.current.instanceMatrix.needsUpdate = true
  }, [blobs])
  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, TREES.length]} castShadow>
        <cylinderGeometry args={[0.18, 0.3, 2.2, 7]} />
        <meshStandardMaterial color="#4a3326" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={foliage} args={[undefined, undefined, blobs.length]} castShadow>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial roughness={0.85} flatShading />
      </instancedMesh>
    </group>
  )
}

function GroundLeaves() {
  const ref = useRef<THREE.InstancedMesh>(null!)
  const count = 520
  useLayoutEffect(() => {
    const r = rng(31)
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      // 小路两侧更密
      const nearPath = i < 260
      const x = nearPath ? (r() - 0.5) * 9 : (r() - 0.5) * 60
      const z = nearPath ? 6.5 + r() * 30 : (r() - 0.5) * 60
      q.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, r() * 6))
      m.compose(new THREE.Vector3(x, 0.025 + r() * 0.01, z), q, new THREE.Vector3(1, 1, 1).multiplyScalar(0.6 + r() * 0.6))
      ref.current.setMatrixAt(i, m)
      ref.current.setColorAt(i, c.set(LEAF_COLORS[i % 3]).offsetHSL(0, 0, -0.08))
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} receiveShadow>
      <circleGeometry args={[0.16, 5]} />
      <meshStandardMaterial roughness={1} side={THREE.DoubleSide} />
    </instancedMesh>
  )
}

function FallingLeaves() {
  const quality = useGame((s) => s.quality)
  const count = quality === 'hd' ? 160 : 70
  const ref = useRef<THREE.InstancedMesh>(null!)
  const leaves = useMemo(() => {
    const r = rng(55)
    return [...Array(count)].map(() => ({
      x: (r() - 0.5) * 40,
      y: r() * 12,
      z: (r() - 0.5) * 40 + 12,
      sp: 0.4 + r() * 0.5,
      ph: r() * 10,
      rs: 1 + r() * 2,
    }))
  }, [count])
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), [])
  useLayoutEffect(() => {
    const c = new THREE.Color()
    leaves.forEach((_, i) => ref.current.setColorAt(i, c.set(LEAF_COLORS[i % 3])))
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [leaves])
  useFrame((st, dt) => {
    const t = st.clock.elapsedTime
    leaves.forEach((l, i) => {
      l.y -= l.sp * dt
      if (l.y < 0.05) l.y = 10 + Math.random() * 3
      v.set(l.x + Math.sin(t * 0.6 + l.ph) * 1.2, l.y, l.z + Math.cos(t * 0.4 + l.ph) * 0.8)
      e.set(t * l.rs + l.ph, t * 0.7 + l.ph, Math.sin(t + l.ph))
      m.compose(v, q.setFromEuler(e), one)
      ref.current.setMatrixAt(i, m)
    })
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh key={count} ref={ref} args={[undefined, undefined, count]}>
      <circleGeometry args={[0.13, 5]} />
      <meshStandardMaterial roughness={0.8} side={THREE.DoubleSide} emissive="#3a1a08" />
    </instancedMesh>
  )
}

function Lamps() {
  const glow = glowTexture('#ffcf8a')
  return (
    <group>
      {LAMPS.map((l, i) => (
        <group key={i} position={[l.x, 0, l.z]}>
          <mesh position-y={1.3} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 2.6, 8]} />
            <meshStandardMaterial color="#2b2b35" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position-y={2.7}>
            <sphereGeometry args={[0.2, 16, 12]} />
            <meshStandardMaterial color="#fff2d6" emissive={PALETTE.warm} emissiveIntensity={2.4} />
          </mesh>
          <sprite position-y={2.7} scale={1.8}>
            <spriteMaterial map={glow} transparent depthWrite={false} blending={THREE.AdditiveBlending} opacity={0.75} />
          </sprite>
          <mesh rotation-x={-Math.PI / 2} position-y={0.02}>
            <circleGeometry args={[1.6, 24]} />
            <meshBasicMaterial map={glow} transparent depthWrite={false} opacity={0.35} blending={THREE.AdditiveBlending} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function WishTree() {
  const moonTex = crescentTexture(false)
  const glow = glowTexture('#e9e6ff')
  const ornaments = useMemo(() => {
    const r = rng(1030)
    return [...Array(14)].map((_, i) => {
      const a = (i / 14) * Math.PI * 2 + r()
      const rad = 1.0 + r() * 1.1
      return { x: Math.cos(a) * rad, y: 2.4 + r() * 1.8, z: Math.sin(a) * rad, ph: r() * 6 }
    })
  }, [])
  const group = useRef<THREE.Group>(null!)
  useFrame((st) => {
    const t = st.clock.elapsedTime
    group.current.children.forEach((c, i) => {
      c.rotation.z = Math.sin(t * 1.4 + ornaments[i].ph) * 0.25
    })
  })
  return (
    <group position={WISH_TREE_POS}>
      {/* 树干 + 分叉 */}
      <mesh position-y={1.2} castShadow>
        <cylinderGeometry args={[0.28, 0.5, 2.4, 9]} />
        <meshStandardMaterial color="#5a3d2e" roughness={0.9} />
      </mesh>
      {[-0.6, 0.7, 2.2].map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 0.5, 2.6, Math.sin(a) * 0.5]} rotation={[Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6]} castShadow>
          <cylinderGeometry args={[0.1, 0.2, 1.6, 7]} />
          <meshStandardMaterial color="#5a3d2e" roughness={0.9} />
        </mesh>
      ))}
      {/* 树冠：半透明发光的秋叶 */}
      {[
        [0, 3.6, 0, 1.7, PALETTE.leafOrange],
        [1.0, 3.2, 0.4, 1.1, PALETTE.leafRed],
        [-1.0, 3.3, -0.3, 1.2, PALETTE.leafGold],
        [0.2, 4.4, -0.6, 1.0, PALETTE.leafRed],
      ].map(([x, y, z, s, c], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} scale={s as number} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={c as string} flatShading roughness={0.7} emissive={c as string} emissiveIntensity={0.18} transparent opacity={0.92} />
        </mesh>
      ))}
      {/* 弯月挂饰 */}
      <group ref={group}>
        {ornaments.map((o, i) => (
          <group key={i} position={[o.x, o.y, o.z]}>
            <mesh position-y={0.18}>
              <cylinderGeometry args={[0.005, 0.005, 0.36]} />
              <meshBasicMaterial color="#e9e6ff" />
            </mesh>
            <sprite scale={0.5}>
              <spriteMaterial map={moonTex} color="#fff6d8" transparent depthWrite={false} />
            </sprite>
            <sprite scale={0.9}>
              <spriteMaterial map={glow} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} />
            </sprite>
          </group>
        ))}
      </group>
      <pointLight position={[0, 3.2, 1.2]} color="#ffd9a8" intensity={14} distance={9} decay={2} />
      {/* 木牌 */}
      <mesh position={[0.9, 0.6, 1.2]} rotation-y={-0.3} castShadow>
        <boxGeometry args={[0.9, 0.45, 0.06]} />
        <meshStandardMaterial color={PALETTE.wood} />
      </mesh>
    </group>
  )
}

function Fireflies() {
  const quality = useGame((s) => s.quality)
  const n = quality === 'hd' ? 60 : 24
  const ref = useRef<THREE.Points>(null!)
  const { positions, seeds } = useMemo(() => {
    const r = rng(4)
    const positions = new Float32Array(n * 3)
    const seeds: number[] = []
    for (let i = 0; i < n; i++) {
      positions[i * 3] = (r() - 0.5) * 30
      positions[i * 3 + 1] = 0.5 + r() * 3
      positions[i * 3 + 2] = (r() - 0.5) * 30 + 14
      seeds.push(r() * 10)
    }
    return { positions, seeds }
  }, [n])
  const base = useMemo(() => positions.slice(), [positions])
  useFrame((st) => {
    const t = st.clock.elapsedTime
    const p = ref.current.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < n; i++) {
      p.setXYZ(i, base[i * 3] + Math.sin(t * 0.5 + seeds[i]) * 0.8, base[i * 3 + 1] + Math.sin(t * 0.9 + seeds[i] * 2) * 0.4, base[i * 3 + 2] + Math.cos(t * 0.4 + seeds[i]) * 0.8)
    }
    p.needsUpdate = true
  })
  return (
    <points ref={ref} key={n}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.22} map={glowTexture('#fff1b8')} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}
