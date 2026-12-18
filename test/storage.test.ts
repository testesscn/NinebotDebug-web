/**
 * 回归测试：removeSecret 只删指定车的密钥，不影响其它车。
 * 「清除本机密钥并重新配对」按钮依赖此行为。
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { loadSecrets, removeSecret, saveSecret } from '../src/services/storage'

// 内存版 localStorage mock（vitest node 环境无浏览器 localStorage）
const store = new Map<string, string>()
const localStorageMock = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
}
vi.stubGlobal('localStorage', localStorageMock)

describe('removeSecret（重新配对按钮依赖）', () => {
  beforeEach(() => store.clear())

  it('只删除指定 SN，保留其它车', () => {
    saveSecret('0MDAJ2450J1011', 'aabb')
    saveSecret('2PDEL2531J1285', 'ccdd')
    removeSecret('0MDAJ2450J1011')
    const secrets = loadSecrets()
    expect(secrets['0MDAJ2450J1011']).toBeUndefined()
    expect(secrets['2PDEL2531J1285']).toBe('ccdd')
  })

  it('删除不存在的 SN 不报错、不改其它数据', () => {
    saveSecret('2PDEL2531J1285', 'ccdd')
    expect(() => removeSecret('0MDANOTFOUND')).not.toThrow()
    expect(loadSecrets()['2PDEL2531J1285']).toBe('ccdd')
  })

  it('删空后 secrets 为空对象', () => {
    saveSecret('0MDAJ2450J1011', 'aabb')
    removeSecret('0MDAJ2450J1011')
    expect(loadSecrets()).toEqual({})
  })
})
