/**
 * 固件中文名映射（把文件名翻译成一句人话）
 * 文件名仍保留在副标题里，方便和上游仓库对照。
 */

export type FirmwareKind = '原厂' | '解速' | '解锁' | '救砖'

export interface FirmwareLabel {
  /** 中文名 */
  name: string
  /** 分类标签 */
  kind: FirmwareKind
  /** 一行补充说明 */
  note?: string
}

export const FIRMWARE_LABELS: Record<string, FirmwareLabel> = {
  DIS_STOCK: { name: 'MZ MIX 2024 · 原厂 v601', kind: '原厂' },
  DIS_SPEED: { name: 'MZ MIX 2024 · 仅解速 v601', kind: '解速' },
  DIS_UNLOCK_V1: { name: 'MZ MIX 2024 · 显示解锁 + 时间电压 V1', kind: '解锁' },
  DIS_UNLOCK_V2: { name: 'MZ MIX 2024 · 显示解锁 + 时间电压 V2', kind: '解锁' },
  DIS_STOCK_V1: { name: 'MZ MIX 2024 · 原厂 + 时间电压 V1', kind: '原厂' },
  DIS_STOCK_V2: { name: 'MZ MIX 2024 · 原厂 + 时间电压 V2', kind: '原厂' },

  MZ3_STOCK: { name: 'MZ3 30 · 原厂 v2.37.8412', kind: '原厂' },
  MZ3_SPEED: { name: 'MZ3 30 · 解速', kind: '解速' },

  MMAX2_STOCK: { name: 'Mmax2 110P · 原厂 v6.4.1', kind: '原厂' },
  MMAX2_SPEED: { name: 'Mmax2 110P · 解速（第三方）', kind: '解速', note: '第三方上传，写入前请确认来源' },

  MZMIX25_STOCK: { name: 'MZ MIX 25 · 原厂 v3.1.5', kind: '原厂' },
  MZMIX25_SPEED: { name: 'MZ MIX 25 · 解速（第三方）', kind: '解速', note: '第三方上传，写入前请确认来源' },

  F2Z_STOCK: { name: 'F2z 110 MAX · 原厂 v865', kind: '原厂' },
  F2Z_SPEED: { name: 'F2z 110 MAX · 显示解锁', kind: '解锁' },
  F2Z_RESCUE: { name: 'F2z 110 MAX · 救砖包', kind: '救砖', note: '仅在引导层拒绝原厂 RAW 时使用' },

  CZ90_STOCK: { name: 'Cz90 · 原厂 v1323', kind: '原厂' },
  CZ90_SPEED: { name: 'Cz90 · 显示解锁 v1323（第三方）', kind: '解锁', note: '第三方上传，写入前请确认来源；上游标注尚未实车验证' },

  TFT_STOCK: { name: '彩屏 · 原厂固件 v341', kind: '原厂' },
}

export const labelOf = (key: string, fallback: string): FirmwareLabel =>
  FIRMWARE_LABELS[key] ?? { name: fallback, kind: '原厂' }

/** 该固件属于哪块板（TFT 独立，其余按仪表处理） */
export const boardOf = (key: string): 'DIS' | 'TFT' => (key.startsWith('TFT') ? 'TFT' : 'DIS')
