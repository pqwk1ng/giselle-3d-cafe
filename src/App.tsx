import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Experience } from './three/Experience'
import { HUD } from './ui/HUD'
import { WardrobePanel } from './ui/WardrobePanel'
import { StartScreen } from './ui/StartScreen'
import { useGame } from './store/useGame'
import { useKeyboard } from './hooks/useKeyboard'
import { useCameraGestures } from './hooks/useCameraGestures'

export default function App() {
  const quality = useGame((s) => s.quality)
  const started = useGame((s) => s.started)
  const stage = useRef<HTMLDivElement>(null)
  const [fontsReady, setFontsReady] = useState(false)

  useKeyboard()
  useCameraGestures(stage)

  // 招牌等 Canvas 贴图依赖网页字体：等字体就绪（最多 2.5s）再搭建场景
  useEffect(() => {
    let done = false
    const finish = () => !done && ((done = true), setFontsReady(true))
    const timer = setTimeout(finish, 2500)
    Promise.all([document.fonts.load('600 40px Fredoka'), document.fonts.load('500 40px "Noto Sans SC"')])
      .then(() => document.fonts.ready)
      .then(finish, finish)
    return () => clearTimeout(timer)
  }, [])

  const hd = quality === 'hd'
  const maxDpr = typeof window !== 'undefined' ? window.devicePixelRatio : 1

  return (
    <main className="fixed inset-0 overflow-hidden bg-night">
      <div ref={stage} id="stage" className="absolute inset-0 touch-none">
        {fontsReady && (
          <Canvas
            shadows={{ type: hd ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap }}
            dpr={hd ? [1, Math.min(2, maxDpr)] : [1, Math.min(1.5, maxDpr)]}
            gl={{ antialias: hd, powerPreference: 'high-performance', preserveDrawingBuffer: true }}
            camera={{ fov: 50, near: 0.1, far: 400, position: [0, 4, 32] }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.2
            }}
          >
            <Suspense fallback={null}>
              <Experience />
            </Suspense>
          </Canvas>
        )}
      </div>
      {started && (
        <>
          <HUD />
          <WardrobePanel />
        </>
      )}
      <StartScreen ready={fontsReady} />
    </main>
  )
}
