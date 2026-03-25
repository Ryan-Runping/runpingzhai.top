import type { FilterState, Subject, GradeLevel, GameCategory } from '../types'
import { useLanguage } from '../i18n/LanguageContext'

interface Props {
  filters: FilterState
  onChange: (filters: FilterState) => void
}

const subjects: (Subject | '全部')[] = ['全部', '语文', '数学', '英语', '理科']
const gradeLevels: (GradeLevel | '全部')[] = ['全部', '小学', '初中', '高中']
const categories: (GameCategory | '全部')[] = ['全部', '竞技', '练习', '趣味']

export default function FilterBar({ filters, onChange }: Props) {
  const { t, d } = useLanguage()

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      {/* 搜索框 */}
      <div className="relative mb-4">
        <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          placeholder={t('filter.search')}
          value={filters.search}
          onChange={e => onChange({ ...filters, search: e.target.value })}
          className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
        />
      </div>

      {/* 筛选标签 */}
      <div className="space-y-3">
        <FilterRow
          label={t('filter.subject')}
          options={subjects}
          active={filters.subject}
          onSelect={v => onChange({ ...filters, subject: v as Subject | '全部' })}
          displayFn={d}
        />
        <FilterRow
          label={t('filter.grade')}
          options={gradeLevels}
          active={filters.gradeLevel}
          onSelect={v => onChange({ ...filters, gradeLevel: v as GradeLevel | '全部' })}
          displayFn={d}
        />
        <FilterRow
          label={t('filter.category')}
          options={categories}
          active={filters.category}
          onSelect={v => onChange({ ...filters, category: v as GameCategory | '全部' })}
          displayFn={d}
        />
      </div>
    </div>
  )
}

function FilterRow({ label, options, active, onSelect, displayFn }: {
  label: string
  options: string[]
  active: string
  onSelect: (v: string) => void
  displayFn: (v: string) => string
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm font-medium text-gray-500 w-12 shrink-0">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {options.map(opt => (
          <button
            key={opt}
            onClick={() => onSelect(opt)}
            className={`px-3 py-1 rounded-lg text-sm transition-all ${
              active === opt
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {displayFn(opt)}
          </button>
        ))}
      </div>
    </div>
  )
}
