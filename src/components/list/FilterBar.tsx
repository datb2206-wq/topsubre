import { ArrowClockwiseIcon, FileXlsIcon } from '@phosphor-icons/react'
import type { UseQueryResult } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/Button'
import { Select } from '@/components/ui/Input'
import { SearchInput } from '@/components/ui/SearchInput'
import { type FilterOption, periodOptions } from '@/config/filters'
import type { ListFilter, ListParams } from '@/hooks/use-list-params'
import { cn } from '@/lib/cn'

interface FilterBarProps {
  children: ReactNode
  /** Các nút ở cuối hàng: làm mới, xuất Excel. */
  actions: ReactNode
}

/** Khung chứa các ô lọc phía trên danh sách. Hẹp thì xếp hai cột. */
export function FilterBar({ children, actions }: FilterBarProps) {
  return (
    <section
      aria-label="Bộ lọc"
      className="@container rounded-2xl border border-line bg-surface px-4 pt-[18px] pb-[22px] shadow-[var(--card-shadow)] sm:px-6"
    >
      <div className="grid grid-cols-2 items-end gap-3 @2xl:grid-cols-3 @4xl:flex">
        {children}
        {/* Số ô lọc chẵn thì các nút xuống hàng mới, trải hết bề ngang. */}
        <div className="flex gap-2 @max-2xl:odd:col-span-full">{actions}</div>
      </div>
    </section>
  )
}

interface FilterFieldProps {
  list: ListParams
  /** Tham số trên URL mà ô này điều khiển. */
  filter: ListFilter
  label: string
}

const fieldClass = 'min-w-0 @4xl:flex-1'
const labelClass = 'mb-[5px] block truncate text-[13px] leading-5 font-semibold text-ink'

interface FilterSelectProps extends FilterFieldProps {
  options: FilterOption[]
  /** Tên của lựa chọn mặc định. */
  emptyLabel?: string
}

export function FilterSelect({ list, filter, label, options, emptyLabel = 'Tất cả' }: FilterSelectProps) {
  return (
    <label className={fieldClass}>
      <span className={labelClass}>{label}</span>
      <Select controlSize="sm" value={list.get(filter)} onChange={(event) => list.set(filter, event.target.value)} className="font-normal">
        <option value="">{emptyLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  )
}

export function FilterSearch({ list, filter, label, placeholder }: FilterFieldProps & { placeholder: string }) {
  return (
    <div className={fieldClass}>
      <span aria-hidden className={labelClass}>
        {label}
      </span>
      <SearchInput hasIcon={false} label={label} value={list.get(filter)} onSearch={(value) => list.set(filter, value)} placeholder={placeholder} />
    </div>
  )
}

/** Hai ô lọc có ở mọi danh sách. */
export function PeriodFilter({ list, label = 'Thời gian' }: { list: ListParams; label?: string }) {
  return <FilterSelect list={list} filter="thoi-gian" label={label} options={periodOptions} />
}

export function SortFilter({ list }: { list: ListParams }) {
  return (
    <FilterSelect list={list} filter="sap-xep" label="Sắp xếp" emptyLabel="Mới nhất" options={[{ value: 'cu-nhat', label: 'Cũ nhất' }]} />
  )
}

export function RefreshButton({ query: { isFetching, refetch } }: { query: UseQueryResult }) {
  return (
    <button
      type="button"
      aria-label="Làm mới danh sách"
      onClick={() => void refetch()}
      className="grid size-[42px] shrink-0 cursor-pointer place-items-center rounded-lg border border-line bg-surface text-ink-3 transition-colors hover:border-primary hover:text-primary-ink"
    >
      <ArrowClockwiseIcon size={17} aria-hidden className={cn(isFetching && 'animate-spin')} />
    </button>
  )
}

export function ExcelButton({ isLoading, disabled, onClick }: { isLoading: boolean; disabled: boolean; onClick: () => void }) {
  return (
    <Button variant="strong" size="field" isLoading={isLoading} disabled={disabled} onClick={onClick} className="max-sm:flex-1">
      {!isLoading && <FileXlsIcon size={16} weight="bold" aria-hidden />}
      Excel
    </Button>
  )
}
