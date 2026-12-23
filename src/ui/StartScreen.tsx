import { useGame } from '../store/useGame'

/** 开场卡片：点击进入（同时解锁移动端音频等需要用户手势的能力） */
export function StartScreen({ ready }: { ready: boolean }) {
  const started = useGame((s) => s.started)
  const start = useGame((s) => s.start)
  const isTouch = useGame((s) => s.isTouch)
  if (started) return null
  return (
    <div className="start-screen absolute inset-0 z-30 flex items-center justify-center p-6">
      <div className="glass-card relative w-full max-w-[380px] px-7 pb-7 pt-8 text-center animate-rise">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#1d1b2e] text-2xl shadow-[0_8px_24px_-8px_rgba(29,27,46,.6)]">🌙</div>
        <p className="text-[10.5px] font-medium tracking-[0.32em] text-ink/50">NO AERI NO LIFE</p>
        <h1 className="font-display mt-1 text-[26px] font-semibold leading-tight tracking-[0.01em] text-ink">Moonlight Café</h1>
        <p className="mt-1 text-[12.5px] tracking-[0.08em] text-ink/60">10.30 HAPPY GISELLE DAY</p>
        <p className="mx-auto mt-4 max-w-[290px] text-[13px] leading-relaxed text-ink/70">
          一间只在秋夜开张的生日咖啡馆。变成一只毛绒小灰猫，沿着落叶小路走进去，为 Aeri 庆生吧。
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 text-left text-[11px] text-ink/65">
          {isTouch ? (
            <>
              <span className="help-item">🕹️ 左下摇杆移动</span>
              <span className="help-item">👆 右侧滑动转视角</span>
              <span className="help-item">🤏 双指缩放</span>
              <span className="help-item">✦ 靠近亮起互动</span>
            </>
          ) : (
            <>
              <span className="help-item">⌨️ WASD 移动</span>
              <span className="help-item">🖱️ 拖拽转视角</span>
              <span className="help-item">␣ 空格跳跃</span>
              <span className="help-item">E 键互动</span>
            </>
          )}
        </div>
        <button id="start-button" className="start-btn mt-6 w-full" disabled={!ready} onClick={start}>
          {ready ? '推门进入 ☕' : '咖啡馆布置中…'}
        </button>
      </div>
    </div>
  )
}
