import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { HandheldId, HeadwearId, OutfitId } from '../data/outfits'
import { outfitById } from '../data/outfits'
import { isTouchDevice } from '../utils/device'

export type Quality = 'smooth' | 'hd'
export type Zone = 'outdoor' | 'floor1' | 'floor2' | 'roof'

export interface Interactable {
  id: string
  label: string
  hint: string
}

interface GameState {
  // —— 持久化（localStorage）——
  outfit: OutfitId
  headwear: HeadwearId
  handheld: HandheldId
  quality: Quality
  // —— 运行时 ——
  isTouch: boolean
  panelOpen: boolean
  zone: Zone
  nearby: Interactable | null
  toast: { id: number; text: string } | null
  started: boolean
  setOutfit: (id: OutfitId) => void
  setHeadwear: (id: HeadwearId) => void
  setHandheld: (id: HandheldId) => void
  setQuality: (q: Quality) => void
  setPanelOpen: (v: boolean) => void
  setZone: (z: Zone) => void
  setNearby: (i: Interactable | null) => void
  showToast: (text: string) => void
  start: () => void
}

const touch = isTouchDevice()

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      outfit: 'birthday',
      headwear: 'partyhat',
      handheld: 'cake',
      quality: touch ? 'smooth' : 'hd',
      isTouch: touch,
      panelOpen: !touch,
      zone: 'outdoor',
      nearby: null,
      toast: null,
      started: false,
      setOutfit: (id) => {
        const o = outfitById(id)
        set({ outfit: id, headwear: o.defaultHead, handheld: o.defaultHand })
      },
      setHeadwear: (headwear) => set({ headwear }),
      setHandheld: (handheld) => set({ handheld }),
      setQuality: (quality) => set({ quality }),
      setPanelOpen: (panelOpen) => set({ panelOpen }),
      setZone: (zone) => get().zone !== zone && set({ zone }),
      setNearby: (nearby) => {
        if (get().nearby?.id !== nearby?.id) set({ nearby })
      },
      showToast: (text) => set({ toast: { id: Date.now(), text } }),
      start: () => set({ started: true }),
    }),
    {
      name: 'giselle-cafe:avatar',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        outfit: s.outfit,
        headwear: s.headwear,
        handheld: s.handheld,
        quality: s.quality,
      }),
    },
  ),
)
