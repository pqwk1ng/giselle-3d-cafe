// 全局配色 —— 黑银 / 月光紫 / 柔粉 / 室内暖黄
export const PALETTE = {
  night: '#0b0d1c',
  nightFog: '#141833',
  ink: '#1b1b24',
  silver: '#c9ccd8',
  silverDeep: '#8d91a3',
  moon: '#e9e6ff',
  lavender: '#a99cf0',
  lavenderDeep: '#6f63c4',
  pink: '#f4b6c8',
  pinkDeep: '#e58aa6',
  warm: '#ffcf8a',
  warmDeep: '#ffad5c',
  cream: '#f6efe4',
  wood: '#8a5a3c',
  woodDark: '#5b3a28',
  leafRed: '#d9573b',
  leafOrange: '#ef8a3a',
  leafGold: '#f2b84b',
  grass: '#1f2d2a',
  fur: '#d6d8e2',
} as const

export const BIRTHDAY = { month: 10, day: 30, label: '10.30' }

// 建筑尺寸（世界坐标，单位≈米，小猫身高≈1.1）
export const CAFE = {
  minX: -8,
  maxX: 8,
  minZ: -6,
  maxZ: 6,
  floor2: 3.6,
  roof: 7.2,
  wallT: 0.25,
  doorHalf: 1.4,
} as const
