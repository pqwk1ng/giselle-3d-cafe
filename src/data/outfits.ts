// 换装数据：5 套主题预设 + 可单独切换的头饰 / 手持物

export type OutfitId = 'dopamine' | 'whiplash' | 'birthday' | 'autumn' | 'synk'
export type HeadwearId = 'none' | 'moonclip' | 'partyhat' | 'beret' | 'headset'
export type HandheldId = 'none' | 'lightstick' | 'cake' | 'americano' | 'towel'

export interface OutfitDef {
  id: OutfitId
  name: string
  sub: string
  swatch: [string, string]
  top: string
  accent: string
  trim: string
  metal?: boolean
  scarf?: string
  skirt?: string
  sparkle?: boolean
  defaultHead: HeadwearId
  defaultHand: HandheldId
}

export const OUTFITS: OutfitDef[] = [
  {
    id: 'dopamine',
    name: 'Dopamine 舞台风',
    sub: '亮片短上衣 · 粉银舞台灯',
    swatch: ['#f4b6c8', '#d7dbe8'],
    top: '#f19bbb',
    accent: '#e4e7f2',
    trim: '#ffffff',
    skirt: '#d7dbe8',
    sparkle: true,
    metal: true,
    defaultHead: 'moonclip',
    defaultHand: 'lightstick',
  },
  {
    id: 'whiplash',
    name: 'Whiplash 黑银辣妹',
    sub: '皮衣 · 银链 · 冷感',
    swatch: ['#1c1c22', '#c9ccd8'],
    top: '#1c1c22',
    accent: '#c9ccd8',
    trim: '#e8eaf2',
    metal: true,
    defaultHead: 'headset',
    defaultHand: 'none',
  },
  {
    id: 'birthday',
    name: '10.30 生日派对',
    sub: '奶油粉纱裙 · 生日帽',
    swatch: ['#ffd6e2', '#ffcf8a'],
    top: '#ffd6e2',
    accent: '#ffcf8a',
    trim: '#ffffff',
    skirt: '#fbe3ec',
    defaultHead: 'partyhat',
    defaultHand: 'cake',
  },
  {
    id: 'autumn',
    name: '秋夜休闲风',
    sub: '燕麦针织 · 格纹围巾',
    swatch: ['#c9a27e', '#8a5a3c'],
    top: '#cfae8c',
    accent: '#8a5a3c',
    trim: '#f6efe4',
    scarf: '#b5523b',
    defaultHead: 'beret',
    defaultHand: 'americano',
  },
  {
    id: 'synk',
    name: 'SYNK 演唱会应援',
    sub: '月光紫外套 · 应援手幅',
    swatch: ['#a99cf0', '#2a2740'],
    top: '#8e82e0',
    accent: '#2a2740',
    trim: '#e9e6ff',
    defaultHead: 'moonclip',
    defaultHand: 'towel',
  },
]

export const HEADWEAR: { id: HeadwearId; name: string; icon: string }[] = [
  { id: 'none', name: '无', icon: '○' },
  { id: 'moonclip', name: '弯月发夹', icon: '🌙' },
  { id: 'partyhat', name: '生日帽', icon: '🎉' },
  { id: 'beret', name: '针织贝雷', icon: '🧶' },
  { id: 'headset', name: '舞台耳麦', icon: '🎧' },
]

export const HANDHELD: { id: HandheldId; name: string; icon: string }[] = [
  { id: 'none', name: '空手', icon: '○' },
  { id: 'lightstick', name: 'aespa 应援棒', icon: '✦' },
  { id: 'cake', name: '生日蛋糕', icon: '🎂' },
  { id: 'americano', name: '冰美式', icon: '🧊' },
  { id: 'towel', name: '紫粉手幅', icon: '🎀' },
]

export const outfitById = (id: OutfitId) => OUTFITS.find((o) => o.id === id) ?? OUTFITS[0]
