import { useEffect, useState } from 'react';
import { getTodayAttendanceApi } from '../features/attendance/attendance.api';

export function useAttendanceGuard() {
  const [canAttend, setCanAttend] = useState(true);
  const [attendBlockReason, setAttendBlockReason] = useState<string | null>(null);

  useEffect(() => {
    void getTodayAttendanceApi()
      .then((res) => {
        setCanAttend(res.isAdminExempt ? true : (res.canAttend ?? true));
        setAttendBlockReason(res.isAdminExempt ? null : (res.attendanceBlockReason ?? null));
      })
      .catch(() => undefined);
  }, []);

  return { canAttend, attendBlockReason };
}
