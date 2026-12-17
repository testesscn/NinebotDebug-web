/**
 * 应急救砖页面逻辑（rescue.html）
 *
 * 场景：第三方解速固件导致仪表反复重启（bootloop），正常刷写流程因窗口太短无法完成。
 * 策略（与上游 issue #99 的救机方法一致）：
 *   1. 固件本地内嵌（同源 fetch），零网络延迟、sha256 校验
 *   2. 用本机已保存的配对密钥免按键登录（getDevices 免选择器）
 *   3. 复用 connect() 已完成的 precomm，跳过 login() 里重复的一次 precomm 往返
 *   4. 循环抢窗口：连上→认证→立即 IAP BEGIN；一旦进 IAP bootloader，仪表停止重启，
 *      后续分包稳定灌入原厂固件
 *   5. 去掉所有确认/倒计时/等待，断开即重试
 *
 * 协议层完全复用 vendor/client.ts（逐字节移植 + 回归测试），本文件不改协议。
 */

import { NinebotBleClient } from './protocol/vendor/client'
import { fromHex, toHex } from './core/bytes'
import { sha256 } from './core/hash'
import { loadSecrets, loadText } from './services/storage'

const STOCK_FILE = 'CZ90_DIS_v1323_stock.bin'
const STOCK_SHA = '9d214c1871fc2f4217e8e72eb7333d0ec6d1dfb6f70e89661e22c0fe2106c88d'
const STOCK_SIZE = 438024
const ATTEMPT_TIMEOUT_MS = 12000
const RETRY_GAP_MS = 40

const el = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T

let firmware: Uint8Array | null = null
let device: BluetoothDevice | null = null
let running = false
let attempts = 0

function log(text: string, level: 'info' | 'ok' | 'warn' | 'error' = 'info'): void {
  const d = new Date()
  const t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`
  const box = el('log')
  const line = document.createElement('div')
  line.className = `line ${level}`
  line.textContent = `[${t}] ${text}`
  box.appendChild(line)
  box.scrollTop = box.scrollHeight
}

function setStatus(text: string): void {
  el('status').textContent = text
}

function setProgress(percent: number, done: number, total: number): void {
  el('bar').style.width = `${Math.max(0, Math.min(100, percent))}%`
  el('progressText').textContent = `${done} / ${total} 包 · ${percent}%`
}

function updateButtons(): void {
  ;(el('start') as HTMLButtonElement).disabled = running || !firmware
  ;(el('stop') as HTMLButtonElement).disabled = !running
  ;(el('pick') as HTMLButtonElement).disabled = running
}

/** 取本机已保存密钥；优先输入框覆盖值 */
function getSecretHex(serial: string): string | null {
  const manual = (el('secret') as HTMLInputElement).value.replace(/[^0-9a-fA-F]/g, '')
  if (manual.length >= 32) return manual.slice(0, 32)
  if (manual.length) return null
  return loadSecrets()[serial] ?? null
}

/** 加载并校验本地固件（同源，零网络延迟） */
async function loadFirmware(): Promise<void> {
  setStatus('正在加载原厂固件…')
  try {
    const res = await fetch(`./${STOCK_FILE}`, { cache: 'force-cache' })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const bytes = new Uint8Array(await res.arrayBuffer())
    if (bytes.length !== STOCK_SIZE) throw new Error(`大小不符 ${bytes.length} != ${STOCK_SIZE}`)
    const hash = toHex(await sha256(bytes))
    if (hash.toLowerCase() !== STOCK_SHA.toLowerCase()) {
      throw new Error(`SHA-256 不符 ${hash.slice(0, 16)}…`)
    }
    firmware = bytes
    el('fw').textContent = `✅ 原厂 v1323 · ${(bytes.length / 1024).toFixed(0)} KB · sha 校验通过`
    log(`固件就绪：${STOCK_FILE}（sha256 ${hash.slice(0, 12)}…）`, 'ok')
  } catch (error) {
    el('fw').textContent = `❌ 加载失败：${(error as Error).message}`
    log(`固件加载失败：${(error as Error).message}`, 'error')
  }
}

/** 从已授权设备里挑目标（优先上次连接的） */
async function initDevice(): Promise<void> {
  if (!navigator.bluetooth) {
    el('dev').textContent = '❌ 当前浏览器不支持 Web Bluetooth'
    return
  }
  try {
    const devs: BluetoothDevice[] = await navigator.bluetooth.getDevices()
    const lastId = loadText('lastDeviceId')
    device = devs.find((d) => d.id === lastId) ?? devs[0] ?? null
    el('dev').textContent = device
      ? `${device.name || '(无名设备)'} · 已授权`
      : '未发现已授权设备，请点「重新选择蓝牙设备」'
    if (device) log(`已授权设备：${device.name || '(无名)'}`, 'ok')
  } catch (error) {
    el('dev').textContent = `读取设备失败：${(error as Error).message}`
  }
  const secrets = loadSecrets()
  const keys = Object.keys(secrets)
  el('keys').textContent = keys.length
    ? keys.map((s) => `${s.slice(0, 4)}****${s.slice(-4)}`).join('、')
    : '（无）— 请先用主界面完成一次配对'
}

/** 用户手势中触发系统选择器，绑定新设备 */
async function pickDevice(): Promise<void> {
  try {
    const dev = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
        '6e400001-0000-0000-006e-696e65626f74',
      ],
    })
    device = dev
    el('dev').textContent = `${dev.name || '(无名设备)'} · 新授权`
    log(`新授权设备：${dev.name || '(无名)'}`, 'ok')
    const secrets = loadSecrets()
    el('keys').textContent = Object.keys(secrets).length
      ? Object.keys(secrets).map((s) => `${s.slice(0, 4)}****${s.slice(-4)}`).join('、')
      : '（无）'
  } catch (error) {
    log(`选择设备取消/失败：${(error as Error).message}`, 'warn')
  }
}

interface RescueClient {
  connect(nameOverride: string, deviceOverride: BluetoothDevice | null): Promise<{
    serial: string
    authParameter: Uint8Array
    serialBytes: Uint8Array
    savedKey: boolean
  }>
  encryption: { establish(key: Uint8Array, authParam: Uint8Array): Promise<void> }
  counter: number
  highestReceived: number
  authenticate(serialBytes: Uint8Array): Promise<void>
  startDisOta(
    firmware: Uint8Array,
    listener?: { onStage?: (s: string) => void; onProgress?: (p: number, d: number, t: number) => void }
  ): Promise<void>
  disconnect(reason?: string): void
}

/** 单次抢窗口尝试 */
async function attemptOnce(): Promise<boolean> {
  const client = new NinebotBleClient({
    onLog: (m: string) => log(m, 'info'),
    onStatus: (m: string) => log(`[状态] ${m}`, 'info'),
    onIdentity: (id: { serial: string; savedKey: boolean }) =>
      log(`身份 SN=${id.serial} savedKey=${id.savedKey}`, 'ok'),
    onAuthenticated: () => log('Encryption2 认证通过', 'ok'),
    onDisconnected: (reason: string) => log(`断开：${reason}`, 'warn'),
  }) as unknown as RescueClient

  let timer: number | undefined
  const guard = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('本次尝试超时')), ATTEMPT_TIMEOUT_MS)
  })

  try {
    const work = (async (): Promise<boolean> => {
      const name = device?.name || loadText('lastDeviceName')
      // connect() 内部已完成 precomm；deviceOverride 走免选择器路径
      const identity = await client.connect(name, device)
      const secretHex = getSecretHex(identity.serial)
      if (!secretHex) throw new Error(`本机没有 SN=${identity.serial} 的密钥`)

      // 关键提速：复用上面的 identity，跳过 login() 里重复的第二次 precomm
      await client.encryption.establish(fromHex(secretHex), identity.authParameter)
      client.counter = 2
      client.highestReceived = -1
      await client.authenticate(identity.serialBytes)

      log('认证完成 → 立即抢发 IAP BEGIN（进 IAP 后仪表停止重启）', 'warn')
      setStatus('认证完成，抢发 IAP BEGIN…')
      await client.startDisOta(firmware!, {
        onStage: (s: string) => {
          log(`OTA: ${s}`, 'info')
          setStatus(s)
        },
        onProgress: (p: number, done: number, total: number) => setProgress(p, done, total),
      })
      return true
    })()
    return await Promise.race([work, guard])
  } catch (error) {
    log(`本次失败：${(error as Error).message} → 立即重试`, 'error')
    return false
  } finally {
    if (timer !== undefined) clearTimeout(timer)
    try {
      client.disconnect('清理连接')
    } catch {
      /* ignore */
    }
  }
}

function loop(): void {
  if (!running) return
  attempts += 1
  log(`=== 第 ${attempts} 次抢窗口（请反复按仪表开机键）===`, 'info')
  setStatus(`第 ${attempts} 次抢窗口…`)
  void attemptOnce().then((ok) => {
    if (!running) return
    if (ok) {
      running = false
      setStatus('✅ 原厂固件刷写完成，等待仪表重启')
      log('✅ 完成！IAP RESET 已发出，等仪表自动重启开机后验证', 'ok')
      updateButtons()
      return
    }
    window.setTimeout(loop, RETRY_GAP_MS)
  })
}

function start(): void {
  if (running || !firmware) return
  if (!device) {
    log('没有已授权设备，请先点「重新选择蓝牙设备」', 'error')
    return
  }
  running = true
  attempts = 0
  setProgress(0, 0, 0)
  updateButtons()
  loop()
}

function stop(): void {
  running = false
  setStatus('已停止')
  log('已手动停止抢刷', 'warn')
  updateButtons()
}

el('start').addEventListener('click', start)
el('stop').addEventListener('click', stop)
el('pick').addEventListener('click', () => void pickDevice())

log('应急救砖页面就绪（仅刷 Cz90 原厂固件）', 'ok')
void loadFirmware()
void initDevice()
updateButtons()
