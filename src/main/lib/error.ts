import axios from 'axios';
import { notify } from './toast';

interface ApiErrorPayload {
  success?: boolean;
  error?: {
    code?: string;
    message?: string;
  };
  message?: string;
}

export function extractApiErrorMessage(
  error: unknown,
  fallback: string,
  networkFallback?: string,
): string {
  if (axios.isAxiosError<ApiErrorPayload>(error)) {
    if (!error.response && networkFallback) {
      return networkFallback;
    }
    const serverMessage = error.response?.data?.error?.message ?? error.response?.data?.message;
    if (serverMessage && typeof serverMessage === 'string' && serverMessage.trim().length > 0) {
      return serverMessage;
    }
  }
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }
  return fallback;
}

export async function runNotifyAction(
  fn: () => Promise<void>,
  {
    setBusy,
    successMessage,
    unexpectedError,
    networkError,
    onSuccess,
  }: {
    setBusy?: (busy: boolean) => void;
    successMessage: string;
    unexpectedError: string;
    networkError: string;
    onSuccess?: () => void | Promise<void>;
  },
): Promise<void> {
  setBusy?.(true);
  try {
    await fn();
    notify.success(successMessage);
    await onSuccess?.();
  } catch (err) {
    notify.error(extractApiErrorMessage(err, unexpectedError, networkError));
  } finally {
    setBusy?.(false);
  }
}
