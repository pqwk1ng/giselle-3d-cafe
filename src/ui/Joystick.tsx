import { useRef, useState } from 'react'
import { input } from '../store/runtime'

const R = 52 // 摇杆半径（px）

/** 左下角半透明虚拟摇杆 */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0, active: false })
  const pid = useRef<number | null>(null)

  const update = (cx: number, cy: number) => {
    const rect = base.current!.getBoundingClientRect()
    let dx = cx - (rect.left + rect.width / 2)
    let dy = cy - (rect.top + rect.height / 2)
    const d = Math.hypot(dx, dy)
    if (d > R) {
      dx = (dx / d) * R
      dy = (dy / d) * R
    }
    setKnob({ x: dx, y: dy, active: true })
    // 小死区，避免轻触漂移
    const nx = dx / R
    const ny = -dy / R
    const mag = Math.hypot(nx, ny)
    if (mag < 0.12) input.stick.set(0, 0)
    else input.stick.set(nx, ny)
  }
  const end = () => {
    pid.current = null
    input.stick.set(0, 0)
    setKnob({ x: 0, y: 0, active: false })
  }

  return (
    <div
      id="joystick"
      ref={base}
      className="pointer-events-auto absolute touch-none select-none"
      style={{
        left: 'calc(env(safe-area-inset-left) + 22px)',
        bottom: 'calc(env(safe-area-inset-bottom) + 26px)',
        width: R * 2 + 28,
        height: R * 2 + 28,
      }}
      onPointerDown={(e) => {
        e.stopPropagation()
        pid.current = e.pointerId
        ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
        update(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (pid.current === e.pointerId) update(e.clientX, e.clientY)
      }}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div className={`joy-base ${knob.active ? 'is-active' : ''}`}>
        <div className="joy-knob" style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}>
          <span>🐾</span>
        </div>
      </div>
    </div>
  )
}
