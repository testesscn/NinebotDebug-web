/** 固件目录（来自上游 MIT 仓库的 assets 清单，sha256 用于下载后校验） */

export interface FirmwareAsset {
  file: string
  sha: string
  size: number
  label: string
}

export const ASSETS = {
  DIS_STOCK: {
    file: "DIS_WMDLB25FKA0960_v601_blueEncrypt.bin",
    sha: "7b1fe3e991e46bd17ae0f5bfd817efcaa00b94a4c895b58752c1e3742321e6f5",
    size: 385024,
    label: "DIS 原厂 v601",
  },
  DIS_SPEED: {
    file: "DIS_WMDLB25FKA0960_v601_speed.bin",
    sha: "896707acff852ba2c8902ad6c9b424690130e72b3b2f5094ea0f0b3939b99973",
    size: 385024,
    label: "DIS 仅解速",
  },
  DIS_UNLOCK_V1: {
    file: "DIS_WMDLB25FKA0960_v601_display_full_v4_time_voltage_v1_blueEncrypt.bin",
    sha: "aa3f4c55aab061a9b5f76fc685369572c4e5a19d352325501c93997c66763260",
    size: 385024,
    label: "DIS 显示解锁 + 时间电压 V1",
  },
  DIS_UNLOCK_V2: {
    file: "DIS_WMDLB25FKA0960_v601_display_full_v4_time_voltage_v2_index33_blueEncrypt.bin",
    sha: "eefcb3c7a4a13f295e041a79b0ff09ac0cc434e37a0f8db7102446c5ae1c74dc",
    size: 385024,
    label: "DIS 显示解锁 + 时间电压 V2",
  },
  DIS_STOCK_V1: {
    file: "DIS_WMDLB25FKA0960_v601_time_voltage_v1_blueEncrypt.bin",
    sha: "406b2d3bc67ca73159d2308975d3db827d80671427859fbf133c3147034d803a",
    size: 385024,
    label: "DIS 原厂 + 时间电压 V1",
  },
  DIS_STOCK_V2: {
    file: "DIS_WMDLB25FKA0960_v601_time_voltage_v2_index33_blueEncrypt.bin",
    sha: "9374be930b5c176270a3c2e0001a9fbfe8b1ac5095c890a1db170822beaf23e5",
    size: 385024,
    label: "DIS 原厂 + 时间电压 V2",
  },
  MZ3_STOCK: {
    file: "MZ3_30_original.bin",
    sha: "05ce8df3d7e987291254e627da1e5dcac31f27fdbb03bb125ce5d23c099cd1ac",
    size: 418104,
    label: "MZ3 30 v2.37.8412 原厂",
  },
  MZ3_SPEED: {
    file: "MZ3_30_speed.bin",
    sha: "120cae28f60ea52fcf0f595800867916f84127822aebfc741eb09438649a6d24",
    size: 418104,
    label: "MZ3 30 解速",
  },
  MMAX2_STOCK: {
    file: "MMAX2_110P_stock.bin",
    sha: "412b037f2ddc043316cfb90625535be7cca685c630ff4b65d0d29f38c536d28c",
    size: 431312,
    label: "Mmax2 110P v6.4.1 原厂",
  },
  MMAX2_SPEED: {
    file: "MMAX2_110P_speed.bin",
    sha: "0e463517e5e06d547525681e459807b21bc81496dd5c38d7d322e5e330a82641",
    size: 431312,
    label: "Mmax2 110P 解速（第三方）",
  },
  MZMIX25_STOCK: {
    file: "MZMIX25_stock.bin",
    sha: "10c06f9fb2fafeeefa9d6b5b5f2a23a571afa5b0392d961de9343c7299b835fe",
    size: 412736,
    label: "MZ MIX 25 v3.1.5 原厂",
  },
  MZMIX25_SPEED: {
    file: "MZMIX25_speed.bin",
    sha: "c0023c8fbddc0ad9cc258203511becc8228633adf437f8a322c0b1369bc519bc",
    size: 412736,
    label: "MZ MIX 25 解速（第三方）",
  },
  F2Z_STOCK: {
    file: "F2Z_DIS_v865_stock.bin",
    sha: "67550fb0783ce6d202b0437d656d4a0c5049b34d567785166303061c66bea9d4",
    size: 412840,
    label: "F2z 110 MAX v865 原厂",
  },
  F2Z_SPEED: {
    file: "F2Z_DIS_v865_25.bin",
    sha: "8ada27246f41818f41cc9333c0eff4798119b578fa7abb0e6c61165f21861672",
    size: 412840,
    label: "F2z 110 MAX v865 显示解锁",
  },
  F2Z_RESCUE: {
    file: "F2Z_DIS_v865_rescue.bin",
    sha: "3737f0a709b95820035c4f44ec458784eaab8545e5068dded0aa653a5baf72c9",
    size: 412840,
    label: "F2z 110 MAX v865 救砖固件",
  },
  CZ90_STOCK: {
    file: "CZ90_DIS_v1323_stock.bin",
    sha: "9d214c1871fc2f4217e8e72eb7333d0ec6d1dfb6f70e89661e22c0fe2106c88d",
    size: 438024,
    label: "Cz90 DIS v1323 原厂",
  },
  CZ90_SPEED: {
    file: "CZ90_DIS_v1323_speed.bin",
    sha: "657e0498c52c3b9372eb41b84afc8543b04ec82545c63aaaa23d6df0c9bae927",
    size: 438024,
    label: "Cz90 DIS v1323 显示解锁（第三方）",
  },
  TFT_STOCK: {
    file: "TFT_Z019CYX25E8C8297_v341_blueEncrypt.bin",
    sha: "6610f143cc2c11b0ede7815db923e775f0751aea42653995b7eb063c02583bfa",
    size: 1791280,
    label: "TFT 原厂 v341",
  },
} as const satisfies Record<string, FirmwareAsset>

export type AssetKey = keyof typeof ASSETS

/** 固件下载镜像（上游 MIT 仓库的固定 commit，保证 sha256 永远对得上） */
const UPSTREAM_COMMIT = '1e4be8f209564b9aed953af80e0eef58cae687a8'

export const MIRRORS: Array<(file: string) => string> = [
  (file) => `https://cdn.jsdelivr.net/gh/EVWD1337/NinebotDebug@${UPSTREAM_COMMIT}/app/src/main/assets/${file}`,
  (file) => `https://raw.githubusercontent.com/EVWD1337/NinebotDebug/${UPSTREAM_COMMIT}/app/src/main/assets/${file}`,
]
