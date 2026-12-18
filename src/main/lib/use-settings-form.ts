import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useI18n } from '../config/i18n/context';
import { extractApiErrorMessage } from './error';
import { useFeedback } from './toast';

interface UseSettingsFormOptions<T> {
  pageTitle: string;
  loadFn: () => Promise<T>;
  onLoaded: (data: T) => void;
  saveFn: () => Promise<unknown>;
  savedMessage: string;
}

/**
 * Shared state and lifecycle for single-form settings pages (CompanyProfile, SystemRules, etc.).
 */
export function useSettingsForm<T>({
  pageTitle,
  loadFn,
  onLoaded,
  saveFn,
  savedMessage,
}: UseSettingsFormOptions<T>) {
  const { t } = useI18n();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [feedback, setFeedback] = useFeedback();

  useEffect(() => {
    document.title = `${pageTitle} | ${t.common.appName}`;
  }, [pageTitle, t.common.appName]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await loadFn();
      onLoaded(data);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t.errors.unexpected, t.errors.network]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);
    try {
      await saveFn();
      setFeedback({ variant: 'success', message: savedMessage });
      setIsDirty(false);
    } catch (error) {
      setFeedback({
        variant: 'error',
        message: extractApiErrorMessage(error, t.errors.unexpected, t.errors.network),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isLoading,
    isSaving,
    isDirty,
    setIsDirty,
    feedback,
    handleSubmit,
  };
}
