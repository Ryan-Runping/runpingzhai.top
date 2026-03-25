import type { QuestionBank } from '../types'

const STORAGE_KEY = 'claw-custom-banks'

/** 获取所有自定义题库 */
export function getCustomBanks(): QuestionBank[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as QuestionBank[]
  } catch {
    return []
  }
}

/** 保存全部自定义题库（替换） */
export function saveCustomBanks(banks: QuestionBank[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(banks))
}

/** 新增一个自定义题库 */
export function addCustomBank(bank: QuestionBank): void {
  const banks = getCustomBanks()
  banks.push(bank)
  saveCustomBanks(banks)
}

/** 更新一个自定义题库 */
export function updateCustomBank(bank: QuestionBank): void {
  const banks = getCustomBanks()
  const index = banks.findIndex(b => b.id === bank.id)
  if (index >= 0) {
    banks[index] = bank
  } else {
    banks.push(bank)
  }
  saveCustomBanks(banks)
}

/** 删除一个自定义题库 */
export function deleteCustomBank(bankId: string): void {
  const banks = getCustomBanks().filter(b => b.id !== bankId)
  saveCustomBanks(banks)
}

/** 按游戏类型获取自定义题库 */
export function getCustomBanksByGameType(gameType: string): QuestionBank[] {
  return getCustomBanks().filter(b => b.gameType === gameType)
}

/** 根据 id 获取单个自定义题库 */
export function getCustomBankById(bankId: string): QuestionBank | undefined {
  return getCustomBanks().find(b => b.id === bankId)
}

/** 判断某个 bankId 是否是自定义题库 */
export function isCustomBank(bankId: string): boolean {
  return bankId.startsWith('custom-')
}

/** 生成唯一的自定义题库 ID */
export function generateCustomBankId(): string {
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}
