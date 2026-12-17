/**
 * 回归测试：移植版（vendor）必须和参考实现的配对报文逐字节一致。
 * 期望值由 nb-pro（参考实现源码）算出：
 *   node tools/pair-vectors.mjs
 */

import { describe, expect, it, vi } from 'vitest'
import { Encryption2 } from '../src/protocol/vendor/encryption2'
import { hex } from '../src/protocol/vendor/bytes'
import { NinebotBleClient } from '../src/protocol/vendor/client'

const NAME = '2PDEL2531J1285'
const AUTH = hex('00112233445566778899aabbccddeeff')
const SECRET = hex('ffeeddccbbaa99887766554433221100ffeeddccbbaa99887766554433221100')

const toHex = (b: Uint8Array): string =>
  Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()

describe('移植版 Encryption2 与参考实现一致', () => {
  it('initial mask / fallback password', async () => {
    const enc = await Encryption2.create(NAME)
    expect(toHex((enc as any).initialMask)).toBe('3069CCC351442FDBE36BDD58AC84A9B3')
    expect(toHex((enc as any).fallbackPassword)).toBe('325044454C323533314A313238350000')
  })

  it('三次 0x5D 与 0x5C 报文', async () => {
    const enc = await Encryption2.create(NAME)
    const sn = new TextEncoder().encode(NAME)

    await enc.establish(SECRET.slice(0, 16), AUTH)
    const temp = await Promise.all(
      [2, 3, 4].map((ctr) => enc.encryptFrame(ctr, concatPlain('5AA50E3E045D00', sn))),
    )
    expect(toHex(temp[0]!)).toBe('5AA50E6A9C4014609E16A8E7017447DF8187C34D5F39CB03680002')
    expect(toHex(temp[1]!)).toBe('5AA50ED7D923E15E01A35C2A7A225DF6B841C740229341F12A0003')
    expect(toHex(temp[2]!)).toBe('5AA50E84348E545A4950E41BD13E37B78AA8C4AA3FB72AEBAA0004')

    await enc.establishPairing(AUTH)
    const commit = await enc.encryptFrame(5, concatPlain('5AA5203E045C00', SECRET))
    expect(toHex(commit)).toBe(
      '5AA520D099FCDE7BAEF77F08179BF5968E0F7D6D603EBE9FA2B3B5728B041C569C6BB6C00D82175399312F0005',
    )
  })

  it('会话帧往返一致', async () => {
    const enc = await Encryption2.create(NAME)
    await enc.establish(SECRET.slice(0, 16), AUTH)
    const plain = hex('5AA500043E5C01')
    const wire = await enc.encryptFrame(2, plain)
    const back = await enc.decryptFrame(wire)
    expect(back.valid).toBe(true)
    expect(back.counter).toBe(2)
    expect(toHex(back.plain)).toBe(toHex(plain))
  })
})

function concatPlain(prefixHex: string, tail: Uint8Array): Uint8Array {
  const head = hex(prefixHex)
  const out = new Uint8Array(head.length + tail.length)
  out.set(head, 0)
  out.set(tail, head.length)
  return out
}

describe('login 不重复 precomm（避免同一次连接内二次身份查询超时）', () => {
  const mkIdentity = (savedKey = true) => ({
    savedKey,
    authParameter: new Uint8Array(16),
    serialBytes: new TextEncoder().encode('0MDAJ2450J1011'),
    serial: '0MDAJ2450J1011',
  })

  it('已有 identity 时直接认证，不再调用 precomm', async () => {
    const c: any = new NinebotBleClient({})
    c.identity = mkIdentity()
    const precomm = vi.fn()
    const establish = vi.fn().mockResolvedValue(undefined)
    const authenticate = vi.fn().mockResolvedValue(undefined)
    c.precomm = precomm
    c.encryption = { establish }
    c.authenticate = authenticate

    await c.login(new Uint8Array(16))

    expect(precomm).not.toHaveBeenCalled()
    expect(establish).toHaveBeenCalledTimes(1)
    expect(authenticate).toHaveBeenCalledTimes(1)
  })

  it('identity 为空时才回退到 precomm（首次连接场景）', async () => {
    const c: any = new NinebotBleClient({})
    c.identity = null
    const identity = mkIdentity()
    const precomm = vi.fn().mockResolvedValue(identity)
    const establish = vi.fn().mockResolvedValue(undefined)
    const authenticate = vi.fn().mockResolvedValue(undefined)
    c.precomm = precomm
    c.encryption = { establish }
    c.authenticate = authenticate

    await c.login(new Uint8Array(16))

    expect(precomm).toHaveBeenCalledTimes(1)
    expect(establish).toHaveBeenCalledTimes(1)
    expect(authenticate).toHaveBeenCalledTimes(1)
  })
})
