import * as THREE from 'three'

const cache = new Map<string, THREE.Texture>()

function finish(canvas: HTMLCanvasElement, key: string) {
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  cache.set(key, tex)
  return tex
}

const FONT = '"Fredoka", "Noto Sans SC", "PingFang SC", system-ui, sans-serif'

/** 招牌：NO AERI NO LIFE / 10.30 HAPPY GISELLE DAY */
export function signTexture() {
  const key = 'sign'
  if (cache.has(key)) return cache.get(key)!
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 320
  const g = c.getContext('2d')!
  const grd = g.createLinearGradient(0, 0, 0, 320)
  grd.addColorStop(0, '#1d1b2e')
  grd.addColorStop(1, '#12111d')
  g.fillStyle = grd
  roundRect(g, 8, 8, 1008, 304, 48)
  g.fill()
  g.lineWidth = 6
  g.strokeStyle = '#c9ccd8'
  roundRect(g, 22, 22, 980, 276, 38)
  g.stroke()
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.shadowColor = '#f4b6c8'
  g.shadowBlur = 24
  g.fillStyle = '#fde8f0'
  g.font = `600 118px ${FONT}`
  g.fillText('NO AERI NO LIFE', 512, 128)
  g.shadowColor = '#a99cf0'
  g.shadowBlur = 18
  g.fillStyle = '#e9e6ff'
  g.font = `500 54px ${FONT}`
  g.fillText('🌙  10.30 HAPPY GISELLE DAY  🌙', 512, 236)
  return finish(c, key)
}

/** 小黑板 / 牌子类：多行文字 */
export function boardTexture(lines: string[], opts: { w?: number; h?: number; bg?: string; fg?: string; size?: number; key: string }) {
  if (cache.has(opts.key)) return cache.get(opts.key)!
  const w = opts.w ?? 512
  const h = opts.h ?? 512
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  g.fillStyle = opts.bg ?? '#22302b'
  g.fillRect(0, 0, w, h)
  g.fillStyle = opts.fg ?? '#f6efe4'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  const size = opts.size ?? 64
  g.font = `600 ${size}px ${FONT}`
  const total = lines.length * size * 1.25
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 - total / 2 + size * 0.62 + i * size * 1.25))
  return finish(c, opts.key)
}

/** 弯月贴图（带柔光），用于天空大月亮与装饰 */
export function crescentTexture(glow = true) {
  const key = 'crescent' + glow
  if (cache.has(key)) return cache.get(key)!
  const s = 512
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  if (glow) {
    const rg = g.createRadialGradient(s / 2, s / 2, s * 0.15, s / 2, s / 2, s / 2)
    rg.addColorStop(0, 'rgba(233,230,255,0.35)')
    rg.addColorStop(1, 'rgba(233,230,255,0)')
    g.fillStyle = rg
    g.fillRect(0, 0, s, s)
  }
  g.save()
  g.beginPath()
  g.arc(s / 2, s / 2, s * 0.26, 0, Math.PI * 2)
  g.fillStyle = '#f3f1ff'
  g.shadowColor = '#e9e6ff'
  g.shadowBlur = glow ? 40 : 0
  g.fill()
  g.globalCompositeOperation = 'destination-out'
  g.beginPath()
  g.arc(s / 2 + s * 0.12, s / 2 - s * 0.07, s * 0.24, 0, Math.PI * 2)
  g.fill()
  g.restore()
  return finish(c, key)
}

/** 毛绒噪点贴图：给小猫做绒毛质感 */
export function furTexture() {
  const key = 'fur'
  if (cache.has(key)) return cache.get(key)!
  const s = 256
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  g.fillStyle = '#b4b6bf'
  g.fillRect(0, 0, s, s)
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * s
    const y = Math.random() * s
    const l = 2 + Math.random() * 5
    const a = Math.random() * Math.PI * 2
    const v = 150 + Math.random() * 90
    g.strokeStyle = `rgba(${v},${v},${v + 8},0.35)`
    g.lineWidth = 1
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    g.stroke()
  }
  const tex = finish(c, key)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(3, 3)
  return tex
}

/** 软光圆点：路灯光晕、萤火、星点 */
export function glowTexture(color = '#ffcf8a') {
  const key = 'glow' + color
  if (cache.has(key)) return cache.get(key)!
  const s = 128
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')!
  const rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  rg.addColorStop(0, color)
  rg.addColorStop(0.25, color + 'aa')
  rg.addColorStop(1, color + '00')
  g.fillStyle = rg
  g.fillRect(0, 0, s, s)
  return finish(c, key)
}

/** 条纹遮阳棚 */
export function stripeTexture(a: string, b: string, n = 8) {
  const key = `stripe${a}${b}${n}`
  if (cache.has(key)) return cache.get(key)!
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 16
  const g = c.getContext('2d')!
  for (let i = 0; i < n; i++) {
    g.fillStyle = i % 2 ? b : a
    g.fillRect((i * 256) / n, 0, 256 / n + 1, 16)
  }
  return finish(c, key)
}

/** 带锯齿感的木地板 */
export function woodFloorTexture() {
  const key = 'woodfloor'
  if (cache.has(key)) return cache.get(key)!
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  for (let i = 0; i < 8; i++) {
    const v = 120 + ((i * 37) % 30)
    g.fillStyle = `rgb(${v + 30},${v - 10},${v - 50})`
    g.fillRect(0, i * 32, 256, 32)
    g.fillStyle = 'rgba(40,20,10,0.35)'
    g.fillRect(0, i * 32, 256, 2)
    g.fillRect(((i * 97) % 200) + 20, i * 32, 2, 32)
  }
  const tex = finish(c, key)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(4, 3)
  return tex
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}
