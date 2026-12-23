import { useEffect } from 'react'
import { input } from '../store/runtime'
import { useGame } from '../store/useGame'

const MAP: Record<string, keyof typeof input.keys> = {
  KeyW: 'f',
  ArrowUp: 'f',
  KeyS: 'b',
  ArrowDown: 'b',
  KeyA: 'l',
  ArrowLeft: 'l',
  KeyD: 'r',
  ArrowRight: 'r',
}

/** 桌面端键盘：WASD / 方向键移动，空格跳跃，E 互动 */
export function useKeyboard() {
  useEffect(() => {
    const isTyping = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      return !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)
    }
    const down = (e: KeyboardEvent) => {
      if (isTyping(e) || !useGame.getState().started) return
      const k = MAP[e.code]
      if (k) {
        input.keys[k] = 1
        e.preventDefault()
      }
      if (e.code === 'Space') {
        if (!e.repeat) input.jumpQueued = true
        e.preventDefault()
      }
      if (e.code === 'KeyE' && !e.repeat) input.interactQueued = true
    }
    const up = (e: KeyboardEvent) => {
      const k = MAP[e.code]
      if (k) input.keys[k] = 0
    }
    const blur = () => {
      input.keys.f = input.keys.b = input.keys.l = input.keys.r = 0
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [])
}
