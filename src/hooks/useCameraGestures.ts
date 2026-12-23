import { useEffect, type RefObject } from 'react'
import { cam } from '../store/runtime'

/**
 * 相机手势（绑定在 3D 画布容器上，UI 控件会自行拦截事件）：
 * - 鼠标 / 单指拖拽：旋转视角
 * - 双指捏合 / 滚轮：缩放
 */
export function useCameraGestures(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const pts = new Map<number, { x: number; y: number }>()
    let pinch = 0

    const down = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (pts.size === 2) pinch = spread()
    }
    const move = (e: PointerEvent) => {
      const prev = pts.get(e.pointerId)
      if (!prev) return
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      prev.x = e.clientX
      prev.y = e.clientY
      if (pts.size === 1) {
        const k = e.pointerType === 'touch' ? 0.008 : 0.005
        cam.yaw -= dx * k
        cam.pitch = clamp(cam.pitch + dy * k * 0.8, 0.08, 1.25)
      } else if (pts.size === 2) {
        const s = spread()
        if (pinch > 0) cam.dist = clamp(cam.dist * (pinch / s), cam.minDist, cam.maxDist)
        pinch = s
      }
    }
    const up = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      if (pts.size < 2) pinch = 0
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      cam.dist = clamp(cam.dist * (1 + Math.sign(e.deltaY) * 0.08), cam.minDist, cam.maxDist)
    }
    function spread() {
      const [a, b] = [...pts.values()]
      return Math.hypot(a.x - b.x, a.y - b.y) || 1
    }

    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [ref])
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
