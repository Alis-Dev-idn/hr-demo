import { Check, ChevronUp, Layers } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { BottomSheet } from './BottomSheet';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
}

interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'pill' | 'segmented';
  /**
   * Perilaku di layar mobile (< 640px):
   * - 'bottom' (default): sticky bottom bar yang membuka BottomSheet naik dari bawah.
   * - 'inline': tetap tampil inline (untuk sub-tab atau tab di dalam Modal).
   */
  mobilePlacement?: 'bottom' | 'inline';
  mobileSheetTitle?: string;
  className?: string;
}

export function Tabs({
  items,
  activeId,
  onChange,
  variant = 'pill',
  mobilePlacement = 'bottom',
  mobileSheetTitle = 'Pilih Tab',
  className = '',
}: TabsProps) {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const activeItem = items.find((i) => i.id === activeId) ?? items[0];
  const hideInlineOnMobile = mobilePlacement === 'bottom' ? 'hidden sm:inline-flex' : '';
  const hideGridOnMobile = mobilePlacement === 'bottom' ? 'hidden sm:inline-grid' : 'grid';

  const renderDesktopTabs = () => {
    if (variant === 'segmented') {
      return (
        <div
          role="tablist"
          style={{ gridTemplateColumns: `repeat(${Math.max(items.length, 1)}, minmax(0, 1fr))` }}
          className={`${hideGridOnMobile} w-full divide-x divide-border overflow-hidden rounded-xl border border-border bg-card shadow-2xs sm:w-auto sm:min-w-[340px] ${className}`}
        >
          {items.map((item) => {
            const isActive = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onChange(item.id)}
                className={`inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-xs font-semibold transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/35 motion-reduce:transition-none sm:gap-2 sm:px-4 sm:text-sm ${
                  isActive
                    ? 'bg-primary/8 text-primary'
                    : 'text-neutral/70 hover:bg-surface/60 hover:text-neutral'
                }`}
              >
                {item.icon ? (
                  <span className="shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                ) : null}
                <span className="truncate">{item.label}</span>
                {item.badge !== undefined ? (
                  <span
                    className={`shrink-0 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums ${
                      isActive ? 'bg-primary/15 text-primary' : 'bg-surface text-neutral/70'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      );
    }

    return (
      <div
        role="tablist"
        className={`${hideInlineOnMobile || 'inline-flex'} flex-wrap items-center gap-1 rounded-2xl border border-border bg-surface/80 p-1 ${className}`}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-all duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/35 motion-reduce:transition-none ${
                isActive ? 'bg-card text-primary shadow-xs' : 'text-neutral/70 hover:text-neutral'
              }`}
            >
              {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
              <span>{item.label}</span>
              {item.badge !== undefined ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    isActive ? 'bg-primary/10 text-primary' : 'bg-border/60 text-neutral/70'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <>
      {renderDesktopTabs()}

      {mobilePlacement === 'bottom' && items.length > 1 && activeItem ? (
        <>
          <div className="fixed inset-x-3 bottom-3 z-30 sm:hidden">
            <button
              type="button"
              onClick={() => setIsSheetOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={isSheetOpen}
              aria-label={`Tab aktif: ${activeItem.label}. Ketuk untuk mengganti tab`}
              className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card/95 px-4 py-2.5 text-left shadow-lg shadow-neutral/12 backdrop-blur-md transition-transform active:scale-[0.98]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  {activeItem.icon ?? <Layers className="h-4 w-4" aria-hidden="true" />}
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral/55">
                    Tab Aktif
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="truncate text-sm font-bold text-neutral">
                      {activeItem.label}
                    </span>
                    {activeItem.badge !== undefined ? (
                      <span className="shrink-0 rounded-full bg-primary/12 px-2 py-0.5 text-[11px] font-bold tabular-nums text-primary">
                        {activeItem.badge}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-surface text-neutral/70">
                <ChevronUp className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          </div>

          <BottomSheet
            isOpen={isSheetOpen}
            onClose={() => setIsSheetOpen(false)}
            title={mobileSheetTitle}
            zIndexClass="z-[75]"
            showCloseButton
          >
            <div className="space-y-1 p-3 pb-5">
              {items.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onChange(item.id);
                      setIsSheetOpen(false);
                    }}
                    className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-neutral hover:bg-surface'
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.icon ? (
                        <span className="shrink-0" aria-hidden="true">
                          {item.icon}
                        </span>
                      ) : null}
                      <span className="truncate text-sm font-semibold">{item.label}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {item.badge !== undefined ? (
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
                            isActive ? 'bg-primary/15 text-primary' : 'bg-surface text-neutral/70'
                          }`}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                      {isActive ? <Check className="h-4 w-4 text-primary" aria-hidden="true" /> : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </BottomSheet>
        </>
      ) : null}
    </>
  );
}
