import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Stars } from '@react-three/drei'
import * as THREE from 'three'
import { useGame } from '../../store/useGame'
import { crescentTexture, glowTexture } from '../textures'

/** 夜空：渐变穹顶 + 星星 + 银河带 + 大弯月 */
export function Sky() {
  const quality = useGame((s) => s.quality)
  return (
    <group>
      <Dome />
      <Stars radius={120} depth={40} count={quality === 'hd' ? 4000 : 1800} factor={4} saturation={0.2} fade speed={0.6} />
      <MilkyWay count={quality === 'hd' ? 3500 : 1500} />
      <Moon />
    </group>
  )
}

function Dome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color('#070818') },
          mid: { value: new THREE.Color('#1a1840') },
          bottom: { value: new THREE.Color('#2b2350') },
        },
        vertexShader: /* glsl */ `
          varying vec3 vP;
          void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 top; uniform vec3 mid; uniform vec3 bottom; varying vec3 vP;
          void main(){
            float h = vP.y;
            vec3 c = mix(bottom, mid, smoothstep(-0.05, 0.25, h));
            c = mix(c, top, smoothstep(0.25, 0.9, h));
            gl_FragColor = vec4(c, 1.0);
          }
        `,
      }),
    [],
  )
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[150, 32, 16]} />
    </mesh>
  )
}

function MilkyWay({ count }: { count: number }) {
  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const tilt = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0.9, 0.4, 0.5))
    const v = new THREE.Vector3()
    const c = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const spread = (Math.random() + Math.random() + Math.random() - 1.5) * 0.18
      v.set(Math.cos(a), spread, Math.sin(a)).normalize().multiplyScalar(110).applyMatrix4(tilt)
      if (v.y < 5) v.y = Math.abs(v.y) + 5
      pos.set([v.x, v.y, v.z], i * 3)
      c.set(i % 4 === 0 ? '#f4b6c8' : i % 3 === 0 ? '#a99cf0' : '#e9e6ff')
      col.set([c.r, c.g, c.b], i * 3)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    return g
  }, [count])
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.9} vertexColors map={glowTexture('#ffffff')} transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </points>
  )
}

function Moon() {
  const tex = crescentTexture(true)
  const halo = glowTexture('#cfc8ff')
  const ref = useRef<THREE.Group>(null!)
  useFrame((st) => {
    // 月亮跟随相机平移（保持“无限远”），只做极轻微的呼吸光
    ref.current.position.set(st.camera.position.x - 28, st.camera.position.y + 30, st.camera.position.z - 100)
    const s = 1 + Math.sin(st.clock.elapsedTime * 0.8) * 0.02
    ref.current.scale.setScalar(s)
  })
  return (
    <group ref={ref}>
      <sprite scale={70} renderOrder={-5}>
        <spriteMaterial map={halo} transparent opacity={0.35} depthWrite={false} fog={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={34} renderOrder={-4}>
        <spriteMaterial map={tex} transparent depthWrite={false} fog={false} toneMapped={false} />
      </sprite>
    </group>
  )
}
