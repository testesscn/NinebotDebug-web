/**
 * 车型与固件的对应关系（用于固件筛选）
 */

export type Board = 'DIS' | 'TFT'

export interface ModelInfo {
  /** 稳定 id（路由/存储用） */
  id: string
  /** 展示名 */
  name: string
  /** 所属板卡 */
  board: Board
  /** 一句话说明 */
  desc: string
}

export const MODELS: ModelInfo[] = [
  { id: 'dis', name: 'MZ MIX 2024', board: 'DIS', desc: 'WMDLB25FKA0960 · 0WDA' },
  { id: 'mz3', name: 'MZ3 30', board: 'DIS', desc: 'v2.37.8412' },
  { id: 'mmax2', name: 'Mmax2 110P', board: 'DIS', desc: 'v6.4.1' },
  { id: 'mzmix25', name: 'MZ MIX 25', board: 'DIS', desc: 'v3.1.5' },
  { id: 'f2z', name: 'F2z 110 MAX', board: 'DIS', desc: 'v865' },
  { id: 'cz90', name: 'Cz90', board: 'DIS', desc: 'v1323 · 0MDA' },
  { id: 'tft', name: '彩屏 TFT', board: 'TFT', desc: 'v341' },
]

/** 固件 key → 车型 id */
const KEY_TO_MODEL: Record<string, string> = {
  DIS_STOCK: 'dis',
  DIS_SPEED: 'dis',
  DIS_UNLOCK_V1: 'dis',
  DIS_UNLOCK_V2: 'dis',
  DIS_STOCK_V1: 'dis',
  DIS_STOCK_V2: 'dis',

  MZ3_STOCK: 'mz3',
  MZ3_SPEED: 'mz3',

  MMAX2_STOCK: 'mmax2',
  MMAX2_SPEED: 'mmax2',

  MZMIX25_STOCK: 'mzmix25',
  MZMIX25_SPEED: 'mzmix25',

  F2Z_STOCK: 'f2z',
  F2Z_SPEED: 'f2z',
  F2Z_RESCUE: 'f2z',

  CZ90_STOCK: 'cz90',
  CZ90_SPEED: 'cz90',

  TFT_STOCK: 'tft',
}

export const modelIdOf = (key: string): string => KEY_TO_MODEL[key] ?? 'dis'

export const modelById = (id: string): ModelInfo | undefined => MODELS.find((m) => m.id === id)

/** 该车型对应的板卡（写帧时用） */
export const boardOfModel = (id: string): Board => modelById(id)?.board ?? 'DIS'
