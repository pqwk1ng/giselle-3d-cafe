import { useEffect, useState } from 'react'
import { input } from '../store/runtime'
import { useGame } from '../store/useGame'
import { Joystick } from './Joystick'

const ZONE_LABEL = {
  outdoor: '🍂 秋夜小路',
  floor1: '☕ 一楼 · 甜点吧台',
  floor2: '💌 二楼 · 回忆小屋',
  roof: '🌙 屋顶 · 赏月露台',
} as const

export function HUD() {
  const isTouch = useGame((s) => s.isTouch)
  const zone = useGame((s) => s.zone)
  const nearby = useGame((s) => s.nearby)
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* 左上：标题与当前区域 */}
      <div className="absolute flex flex-col gap-2" style={{ left: 'calc(env(safe-area-inset-left) + 16px)', top: 'calc(env(safe-area-inset-top) + 14px)' }}>
        <div className="glass-pill pointer-events-auto flex items-center gap-2 px-4 py-2">
          <span className="text-lg leading-none">🌙</span>
          <div className="leading-tight">
            <div className="font-display text-[13px] font-semibold tracking-wide text-ink">Moonlight Café</div>
            <div className="text-[10.5px] tracking-[0.12em] text-ink/60">10.30 HAPPY GISELLE DAY</div>
          </div>
        </div>
        <div className="glass-chip self-start px-3 py-1 text-[11.5px] text-ink/80">{ZONE_LABEL[zone]}</div>
      </div>

      <QualityToggle />

      {/* 桌面端互动提示 */}
      {!isTouch && nearby && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <button
            id="interact-prompt"
            className="glass-pill pointer-events-auto flex items-center gap-3 px-4 py-2.5 animate-rise"
            onClick={() => (input.interactQueued = true)}
          >
            <kbd className="key-cap">E</kbd>
            <span className="text-sm font-medium text-ink">{nearby.label}</span>
            <span className="text-xs text-ink/55">{nearby.hint}</span>
          </button>
        </div>
      )}
      {!isTouch && <DesktopHelp />}

      {isTouch && (
        <>
          <Joystick />
          <MobileButtons />
        </>
      )}
      <Toast />
    </div>
  )
}

function QualityToggle() {
  const quality = useGame((s) => s.quality)
  const setQuality = useGame((s) => s.setQuality)
  return (
    <div className="absolute" style={{ right: 'calc(env(safe-area-inset-right) + 16px)', top: 'calc(env(safe-area-inset-top) + 14px)' }}>
      <div id="quality-toggle" className="glass-pill pointer-events-auto flex p-1 text-[12px]" role="radiogroup" aria-label="画质">
        {(
          [
            ['smooth', '流畅'],
            ['hd', '高清'],
          ] as const
        ).map(([q, label]) => (
          <button
            key={q}
            role="radio"
            aria-checked={quality === q}
            className={`seg-btn ${quality === q ? 'is-on' : ''}`}
            onClick={() => setQuality(q)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

function MobileButtons() {
  const nearby = useGame((s) => s.nearby)
  return (
    <div
      className="absolute flex flex-col items-end gap-3"
      style={{ right: 'calc(env(safe-area-inset-right) + 22px)', bottom: 'calc(env(safe-area-inset-bottom) + 30px)' }}
    >
      {nearby && (
        <button
          id="mobile-interact"
          className="action-btn action-btn--interact pointer-events-auto animate-rise"
          onPointerDown={(e) => {
            e.stopPropagation()
            input.interactQueued = true
          }}
        >
          <span className="text-xl leading-none">✦</span>
          <span className="max-w-[86px] truncate text-[10.5px] leading-tight">{nearby.label}</span>
        </button>
      )}
      <button
        id="mobile-jump"
        className="action-btn pointer-events-auto"
        onPointerDown={(e) => {
          e.stopPropagation()
          input.jumpQueued = true
        }}
      >
        <span className="text-[22px] leading-none">⤒</span>
        <span className="text-[10.5px]">跳跃</span>
      </button>
    </div>
  )
}

function DesktopHelp() {
  const [open, setOpen] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setOpen(false), 9000)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="absolute bottom-6 left-5">
      <button className="glass-chip pointer-events-auto px-3 py-1.5 text-[11.5px] text-ink/75" onClick={() => setOpen((v) => !v)}>
        {open ? (
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span><kbd className="key-cap">W</kbd><kbd className="key-cap">A</kbd><kbd className="key-cap">S</kbd><kbd className="key-cap">D</kbd> 移动</span>
            <span>拖拽 旋转视角</span>
            <span>滚轮 缩放</span>
            <span><kbd className="key-cap">Space</kbd> 跳跃</span>
            <span><kbd className="key-cap">E</kbd> / 点击星标 互动</span>
          </span>
        ) : (
          '⌨️ 操作说明'
        )}
      </button>
    </div>
  )
}

function Toast() {
  const toast = useGame((s) => s.toast)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 3600)
    return () => clearTimeout(t)
  }, [toast])
  if (!toast) return null
  return (
    <div className="absolute left-1/2 top-[18%] w-[min(88vw,440px)] -translate-x-1/2">
      <div key={toast.id} className={`glass-card px-5 py-3.5 text-center text-[13.5px] leading-relaxed text-ink transition-all duration-300 ${visible ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0'}`}>
        {toast.text}
      </div>
    </div>
  )
}
