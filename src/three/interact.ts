import { INTERACTS, type InteractPoint } from '../data/interactables'
import { useGame } from '../store/useGame'
import { player } from '../store/runtime'

const cursor = new Map<string, number>()

/** 触发一次互动（第一阶段：轮播店员台词 / 模块预告） */
export function triggerInteract(id: string) {
  const it = INTERACTS.find((i) => i.id === id)
  if (!it) return
  const n = cursor.get(id) ?? 0
  cursor.set(id, n + 1)
  useGame.getState().showToast(it.lines[n % it.lines.length])
}

export function distanceTo(it: InteractPoint) {
  const dy = Math.abs(player.pos.y - it.pos[1])
  if (dy > 1.6) return Infinity
  return Math.hypot(player.pos.x - it.pos[0], player.pos.z - it.pos[2])
}

export function findNearby(): InteractPoint | null {
  let best: InteractPoint | null = null
  let bd = Infinity
  for (const it of INTERACTS) {
    const d = distanceTo(it)
    if (d < it.radius && d < bd) {
      bd = d
      best = it
    }
  }
  return best
}
