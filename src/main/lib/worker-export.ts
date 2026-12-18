import { downloadJobFileApi, pollAsyncJobUntilDone } from '../features/jobs/jobs.api';
import { extractApiErrorMessage } from './error';
import { notify } from './toast';

export async function runWorkerExcelExport(options: {
  startJob: () => Promise<{ jobId: string; status: string }>;
  fallbackFileName: string;
  loadingMessage?: string;
  successMessage?: string;
  unexpectedError: string;
  networkError: string;
}): Promise<void> {
  const toastId = notify.loading(options.loadingMessage ?? 'Menyiapkan file Excel...');
  try {
    const queued = await options.startJob();
    const finalJob = await pollAsyncJobUntilDone(
      queued.jobId,
      (job) => {
        notify.progress(toastId, job.message, job.progress);
      },
      ['ready', 'completed'],
    );
    const resData = (finalJob.result ?? {}) as { fileName?: string };
    await downloadJobFileApi(queued.jobId, resData.fileName || options.fallbackFileName);
    notify.update(toastId, 'success', options.successMessage ?? 'File Excel berhasil diunduh.');
  } catch (err) {
    notify.update(
      toastId,
      'error',
      extractApiErrorMessage(err, options.unexpectedError, options.networkError),
    );
  }
}
