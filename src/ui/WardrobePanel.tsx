import { HANDHELD, HEADWEAR, OUTFITS } from '../data/outfits'
import { useGame } from '../store/useGame'

/** 右侧可折叠换装面板（奶油米 × 淡紫圆角胶囊风） */
export function WardrobePanel() {
  const open = useGame((s) => s.panelOpen)
  const setOpen = useGame((s) => s.setPanelOpen)
  const outfit = useGame((s) => s.outfit)
  const headwear = useGame((s) => s.headwear)
  const handheld = useGame((s) => s.handheld)
  const setOutfit = useGame((s) => s.setOutfit)
  const setHeadwear = useGame((s) => s.setHeadwear)
  const setHandheld = useGame((s) => s.setHandheld)

  return (
    <aside className={`wardrobe pointer-events-none ${open ? 'is-open' : ''}`} aria-label="换装面板">
      <button
        id="wardrobe-toggle"
        className="wardrobe-tab pointer-events-auto"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <span className="text-base leading-none">{open ? '›' : '👗'}</span>
        <span className="wardrobe-tab-label">{open ? '收起' : '换装'}</span>
      </button>

      <div className="wardrobe-sheet pointer-events-auto" onPointerDown={(e) => e.stopPropagation()}>
        <header className="mb-3 flex items-baseline justify-between">
          <h2 className="font-display text-[15px] font-semibold tracking-wide text-ink">Q 版换装间</h2>
          <span className="text-[10.5px] tracking-[0.14em] text-ink/45">AUTO-SAVED</span>
        </header>

        <section>
          <h3 className="section-title">主题套装</h3>
          <div className="flex flex-col gap-1.5">
            {OUTFITS.map((o) => (
              <button
                key={o.id}
                id={`outfit-${o.id}`}
                className={`outfit-row ${outfit === o.id ? 'is-on' : ''}`}
                onClick={() => setOutfit(o.id)}
              >
                <span className="swatch" style={{ background: `linear-gradient(135deg, ${o.swatch[0]} 0 50%, ${o.swatch[1]} 50% 100%)` }} />
                <span className="flex min-w-0 flex-col items-start">
                  <span className="truncate text-[12.5px] font-medium text-ink">{o.name}</span>
                  <span className="truncate text-[10.5px] text-ink/50">{o.sub}</span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h3 className="section-title">头饰</h3>
          <div className="grid grid-cols-5 gap-1.5">
            {HEADWEAR.map((h) => (
              <button key={h.id} id={`head-${h.id}`} className={`chip-btn ${headwear === h.id ? 'is-on' : ''}`} onClick={() => setHeadwear(h.id)} title={h.name}>
                <span className="text-[17px] leading-none">{h.icon}</span>
                <span className="text-[9.5px] leading-tight">{h.name}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-4">
          <h3 className="section-title">手持物</h3>
          <div className="grid grid-cols-5 gap-1.5">
            {HANDHELD.map((h) => (
              <button key={h.id} id={`hand-${h.id}`} className={`chip-btn ${handheld === h.id ? 'is-on' : ''}`} onClick={() => setHandheld(h.id)} title={h.name}>
                <span className="text-[17px] leading-none">{h.icon}</span>
                <span className="text-[9.5px] leading-tight">{h.name}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  )
}
