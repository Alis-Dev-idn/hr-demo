import { extractApiErrorMessage } from '../../lib/error';
import { notify } from '../../lib/toast';
import { downloadJobFileApi, pollAsyncJobUntilDone } from '../jobs/jobs.api';
import { exportPayslipPdfApi } from './payroll.api';
import type { PayrollSlipDto } from './payroll.schema';

export async function downloadPayslipPdfViaWorker(
  slip: PayrollSlipDto,
  unexpectedError: string,
  networkError: string,
): Promise<void> {
  const toastId = notify.loading('Menyiapkan PDF Slip Gaji via worker...');
  try {
    const started = await exportPayslipPdfApi(slip.id);
    const doneState = await pollAsyncJobUntilDone(
      started.jobId,
      (job) => notify.progress(toastId, job.message, job.progress),
      ['completed']
    );
    const fileName =
      (doneState.result?.fileName as string | undefined) ??
      `slip-gaji-${slip.employeeNumber}-${slip.periodYear}${String(slip.periodMonth).padStart(2, '0')}.pdf`;
    await downloadJobFileApi(started.jobId, fileName);
    notify.update(toastId, 'success', 'PDF Slip Gaji berhasil diunduh');
  } catch (err) {
    notify.update(toastId, 'error', extractApiErrorMessage(err, unexpectedError, networkError));
  }
}
