import { LottieLight } from 'lottie-react';
import { useCallback, useState } from 'react';
import { toast, type Id, type ToastOptions } from 'react-toastify';
import errorAnim from '../assets/lottie/error.json';
import infoAnim from '../assets/lottie/info.json';
import successAnim from '../assets/lottie/success.json';
import warningAnim from '../assets/lottie/warning.json';

type NotifyVariant = 'success' | 'error' | 'warning' | 'info';

const ANIMATION_MAP: Record<NotifyVariant, object> = {
  success: successAnim,
  error: errorAnim,
  warning: warningAnim,
  info: infoAnim,
};

function LottieToastIcon({ variant }: { variant: NotifyVariant }) {
  return (
    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center" aria-hidden="true">
      <LottieLight
        src={ANIMATION_MAP[variant] as Record<string, unknown>}
        loop={false}
        autoplay
        className="h-8 w-8"
      />
    </span>
  );
}

function CircularProgressLoader({ progress }: { progress: number }) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  const radius = 13;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <span
      className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center"
      aria-hidden="true"
    >
      <svg className="h-8 w-8 -rotate-90" viewBox="0 0 32 32">
        <circle
          cx="16"
          cy="16"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="text-primary/20"
        />
        <circle
          cx="16"
          cy="16"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="text-primary transition-all duration-300"
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold tabular-nums text-primary">
        {clamped}%
      </span>
    </span>
  );
}

const baseOptions = (variant: NotifyVariant, options?: ToastOptions): ToastOptions => ({
  icon: <LottieToastIcon variant={variant} />,
  className: `upajiwa-toast upajiwa-toast--${variant}`,
  ...options,
});

export const notify = {
  success(message: string, options?: ToastOptions) {
    return toast.success(message, baseOptions('success', options));
  },
  error(message: string, options?: ToastOptions) {
    return toast.error(message, baseOptions('error', options));
  },
  warning(message: string, options?: ToastOptions) {
    return toast.warning(message, baseOptions('warning', options));
  },
  info(message: string, options?: ToastOptions) {
    return toast.info(message, baseOptions('info', options));
  },
  loading(message: string, options?: ToastOptions): Id {
    return toast.loading(message, {
      className: 'upajiwa-toast upajiwa-toast--info',
      hideProgressBar: true,
      closeButton: false,
      icon: <CircularProgressLoader progress={0} />,
      ...options,
    });
  },
  progress(id: Id, message: string, progress: number, options?: ToastOptions) {
    toast.update(id, {
      render: message,
      type: 'info',
      isLoading: true,
      autoClose: false,
      hideProgressBar: true,
      closeButton: false,
      icon: <CircularProgressLoader progress={progress} />,
      className: 'upajiwa-toast upajiwa-toast--info',
      ...options,
    });
  },
  update(id: Id, variant: NotifyVariant, message: string, options?: ToastOptions) {
    toast.update(id, {
      render: message,
      type: variant,
      isLoading: false,
      autoClose: 3500,
      hideProgressBar: false,
      closeButton: true,
      ...baseOptions(variant, options),
    });
  },
};

export interface FeedbackState {
  variant: 'success' | 'error';
  message: string;
}

export function useFeedback() {
  const [feedback, setFeedbackState] = useState<FeedbackState | null>(null);

  const setFeedback = useCallback((next: FeedbackState | null) => {
    setFeedbackState(next);
    if (next) {
      notify[next.variant](next.message);
    }
  }, []);

  return [feedback, setFeedback] as const;
}
