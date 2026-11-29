import React, { useMemo, useState } from 'react'
import { Plus, Trash2, Wallet } from 'lucide-react'
import { EmptyState, PageHeader, Surface, TagBadge } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { toLocalDateKey } from '../utils/date'

export function FinanceModule() {
  const { snapshot, addFinanceEntry, deleteFinanceEntry } = useOS()

  const [date, setDate] = useState(() => toLocalDateKey())
  const [type, setType] = useState<'income' | 'expense'>('expense')
  const [category, setCategory] = useState('Học tập / Sách')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')

  const totals = useMemo(() => {
    let income = 0
    let expense = 0
    for (const item of snapshot.financeEntries) {
      if (item.type === 'income') income += item.amount
      else expense += item.amount
    }
    return { income, expense, balance: income - expense }
  }, [snapshot.financeEntries])

  const fmt = (n: number) =>
    `${n.toLocaleString('vi-VN')} ${snapshot.settings.currency}`

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    const num = Number(amount)
    if (!num || num <= 0) return
    addFinanceEntry({
      date,
      type,
      category: category.trim() || 'Khác',
      amount: num,
      note: note.trim(),
    })
    setAmount('')
    setNote('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance"
        subtitle="Quản lý thu chi cá nhân minh bạch và lưu cục bộ."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Tổng thu</div>
          <div className="font-mono-num mt-1 text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            +{fmt(totals.income)}
          </div>
        </Surface>
        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Tổng chi</div>
          <div className="font-mono-num mt-1 text-lg font-semibold text-red-600 dark:text-red-400">
            -{fmt(totals.expense)}
          </div>
        </Surface>
        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Số dư ròng</div>
          <div className="font-mono-num mt-1 text-lg font-semibold">
            {fmt(totals.balance)}
          </div>
        </Surface>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <Surface className="h-fit p-5 lg:col-span-4">
          <h2 className="mb-3 text-sm font-semibold">Ghi nhận giao dịch</h2>
          <form onSubmit={handleAdd} className="space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'income' | 'expense')}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="expense">Chi tiêu</option>
                <option value="income">Thu nhập</option>
              </select>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Danh mục (Ăn uống, Học phí, API...)"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="number"
              required
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Số tiền (${snapshot.settings.currency})`}
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Ghi chú..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" /> Lưu giao dịch
            </button>
          </form>
        </Surface>

        <Surface className="p-5 lg:col-span-8">
          <h2 className="mb-3 text-sm font-semibold">
            Lịch sử thu chi ({snapshot.financeEntries.length})
          </h2>
          {snapshot.financeEntries.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="Chưa có giao dịch nào"
              description="Thêm các khoản thu hoặc chi để theo dõi dòng tiền cá nhân."
            />
          ) : (
            <div className="space-y-2">
              {snapshot.financeEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2.5 text-xs dark:border-zinc-800"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <TagBadge tone={entry.type === 'income' ? 'emerald' : 'red'}>
                        {entry.type === 'income' ? 'Thu' : 'Chi'}
                      </TagBadge>
                      <span className="font-medium">{entry.category}</span>
                      <span className="font-mono-num text-zinc-500">{entry.date}</span>
                    </div>
                    {entry.note && <p className="mt-1 text-zinc-500">{entry.note}</p>}
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`font-mono-num font-semibold ${
                        entry.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-zinc-900 dark:text-zinc-100'
                      }`}
                    >
                      {entry.type === 'income' ? '+' : '-'}
                      {fmt(entry.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteFinanceEntry(entry.id)}
                      className="rounded p-1 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Surface>
      </div>
    </div>
  )
}

