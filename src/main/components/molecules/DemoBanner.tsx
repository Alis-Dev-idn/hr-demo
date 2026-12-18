import { RotateCcw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { resetDemoDb } from '../../demo/demoStore';
import { notify } from '../../lib/toast';

interface DemoBannerProps {
  compact?: boolean;
  showReset?: boolean;
}

export function DemoBanner({ compact = false, showReset = false }: DemoBannerProps) {
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = () => {
    setIsResetting(true);
    resetDemoDb();
    notify.success('Data demo berhasil dikembalikan ke kondisi awal.');
    window.setTimeout(() => {
      window.location.href = `${import.meta.env.BASE_URL}login`;
    }, 350);
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className={`border-b border-amber-300/80 bg-amber-50/95 text-amber-950 ${
        compact ? 'rounded-xl border px-3 py-2 text-xs' : 'px-4 py-2 text-xs sm:px-6'
      }`}
    >
      <div className="mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-900">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Mode Demo
          </span>
          <p className="font-medium text-amber-900">
            Ini adalah versi <strong>demo</strong> — seluruh data merupakan simulasi gambaran sistem, bukan data asli.
          </p>
        </div>

        {showReset ? (
          <button
            type="button"
            onClick={handleReset}
            disabled={isResetting}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 shadow-xs transition hover:bg-amber-100 disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            {isResetting ? 'Mereset...' : 'Reset Data Demo'}
          </button>
        ) : null}
      </div>
    </div>
  );
}
