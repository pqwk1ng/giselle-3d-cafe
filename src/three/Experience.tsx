import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { PALETTE } from '../data/constants'
import { INTERACTS } from '../data/interactables'
import { useGame } from '../store/useGame'
import { player } from '../store/runtime'
import { Sky } from './world/Sky'
import { Outdoor } from './world/Outdoor'
import { Cafe } from './world/Cafe'
import { PlayerController } from './player/PlayerController'
import { distanceTo, triggerInteract } from './interact'

export function Experience() {
  return (
    <>
      <color attach="background" args={[PALETTE.night]} />
      <fog attach="fog" args={[PALETTE.nightFog, 26, 78]} />
      <Lights />
      <Sky />
      <Outdoor />
      <Cafe />
      <Markers />
      <PlayerController />
    </>
  )
}

function Lights() {
  const quality = useGame((s) => s.quality)
  const dir = useRef<THREE.DirectionalLight>(null!)
  const { scene } = useThree()
  const mapSize = quality === 'hd' ? 2048 : 512

  useEffect(() => {
    scene.add(dir.current.target)
    return () => {
      scene.remove(dir.current.target)
    }
  }, [scene])

  useEffect(() => {
    const l = dir.current
    l.shadow.mapSize.set(mapSize, mapSize)
    l.shadow.map?.dispose()
    l.shadow.map = null
  }, [mapSize])

  // 月光方向光跟随小猫，只在周围一小块区域投射阴影 → 阴影更清晰也更省
  useFrame(() => {
    const p = player.pos
    dir.current.position.set(p.x - 14, p.y + 26, p.z - 18)
    dir.current.target.position.set(p.x, p.y, p.z)
  })

  return (
    <>
      <hemisphereLight args={['#8a86c8', '#2a2f3a', 1.35]} />
      <ambientLight color="#5a568e" intensity={0.6} />
      <directionalLight
        ref={dir}
        color="#cfc8ff"
        intensity={1.5}
        castShadow
        shadow-bias={-0.0006}
        shadow-normalBias={0.04}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-camera-near={1}
        shadow-camera-far={70}
      />
    </>
  )
}

/** 互动点上方漂浮的小星标；靠近时变亮，也可以直接点击 */
function Markers() {
  const nearby = useGame((s) => s.nearby)
  const zone = useGame((s) => s.zone)
  const showToast = useGame((s) => s.showToast)
  const refs = useRef<(THREE.Group | null)[]>([])
  useFrame((st) => {
    const t = st.clock.elapsedTime
    refs.current.forEach((g, i) => {
      if (!g) return
      g.position.y = INTERACTS[i].pos[1] + 2.1 + Math.sin(t * 2 + i) * 0.1
      g.rotation.y = t * 1.5 + i
    })
  })
  return (
    <group>
      {INTERACTS.map((it, i) => {
        const active = nearby?.id === it.id
        const hidden = (zone === 'floor1' && it.pos[1] > 1) || (zone === 'floor2' && it.pos[1] > 5)
        return (
          <group
            key={it.id}
            visible={!hidden}
            ref={(g) => {
              refs.current[i] = g
            }}
            position={[it.pos[0], it.pos[1] + 2.1, it.pos[2]]}
            onClick={(e) => {
              if (e.delta > 8) return
              e.stopPropagation()
              if (distanceTo(it) < 5) triggerInteract(it.id)
              else showToast(`🐾 再走近一点，就能和「${it.label}」互动啦`)
            }}
            onPointerOver={() => (document.body.style.cursor = 'pointer')}
            onPointerOut={() => (document.body.style.cursor = '')}
          >
            <mesh scale={active ? 1.35 : 1}>
              <octahedronGeometry args={[0.16]} />
              <meshStandardMaterial
                color={active ? '#ffffff' : PALETTE.pink}
                emissive={active ? PALETTE.moon : PALETTE.pinkDeep}
                emissiveIntensity={active ? 2.2 : 0.9}
                toneMapped={false}
              />
            </mesh>
            {/* 更大的透明点击热区，方便手指点中 */}
            <mesh>
              <sphereGeometry args={[0.55, 8, 6]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
