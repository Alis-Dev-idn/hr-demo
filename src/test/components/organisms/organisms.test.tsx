import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as authCtx from '../../../main/features/auth/auth.context';
import * as notificationsApi from '../../../main/features/notifications/notifications.api';
import { renderWithProviders } from '../../test-utils';
import {
  AuthCard,
  ConfirmDialog,
  EmptyWorkspaceCard,
  FilePreviewModal,
  Modal,
  NotificationBell,
  PayslipPreviewCard,
  PromotionReminderCard,
  ResponsiveFilterBar,
  WelcomeCard,
} from '../../../main/components/organisms/index';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Area: () => null,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
}));

describe('components/organisms', () => {
  it('renders AuthCard, EmptyWorkspaceCard, WelcomeCard, Modal, ConfirmDialog', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onClose = vi.fn();

    renderWithProviders(
      <div>
        <AuthCard title="Sign In" subtitle="Welcome">
          <div>Form</div>
        </AuthCard>
        <EmptyWorkspaceCard />
        <WelcomeCard username="alice" roles={['Admin']} onLogout={vi.fn()} />
        <Modal isOpen={true} onClose={onClose} title="My Modal">
          <div>ModalContent</div>
        </Modal>
        <ConfirmDialog
          isOpen={true}
          title="Delete?"
          description="Sure?"
          onConfirm={onConfirm}
          onCancel={onCancel}
        />
      </div>,
    );

    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.getByText('ModalContent')).toBeInTheDocument();
    expect(screen.getByText('Delete?')).toBeInTheDocument();
  });

  it('renders ResponsiveFilterBar, NotificationBell, PromotionReminderCard, FilePreviewModal, PayslipPreviewCard', () => {
    vi.spyOn(authCtx, 'useAuth').mockReturnValue({
      user: { id: 'u1', username: 'alice', roles: ['admin'], permissions: [], systemMode: 'saas' },
      isAuthenticated: true,
      isInitializing: false,
      login: vi.fn(),
      logout: vi.fn(),
      refreshUser: vi.fn(),
    });
    vi.spyOn(notificationsApi, 'listNotificationsApi').mockResolvedValue({
      items: [],
      unreadCount: 2,
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    renderWithProviders(
      <div>
        <ResponsiveFilterBar
          searchSlot={<input placeholder="Cari..." />}
          onOpenMobileFilters={vi.fn()}
          onApplyMobileFilters={vi.fn()}
          renderFilters={() => <div>Filters</div>}
        />
        <NotificationBell />
        <PromotionReminderCard
          title="Promotions"
          items={[
            {
              id: 'p1',
              employeeId: 'e1',
              employeeName: 'Alice',
              employeeNumber: 'EMP-1',
              departmentName: 'HR',
              fromPositionId: null,
              fromPositionName: 'Staff',
              toPositionId: 'pos2',
              toPositionName: 'Lead',
              mode: 'manual',
              intervalMonths: null,
              baseDate: null,
              targetDate: '2026-12-31',
              status: 'active',
              signal: 'yellow',
              daysRemaining: 10,
              notes: '',
              appliedAt: null,
              dismissedAt: null,
              createdAt: null,
            },
          ]}
        />
        <FilePreviewModal isOpen={true} onClose={vi.fn()} fileUrl="/api/files/f1" title="Doc.pdf" />
        <PayslipPreviewCard
          slip={{
            id: 's1',
            payrollRunId: 'r1',
            employeeId: 'e1',
            employeeNumber: 'EMP-1',
            fullName: 'Alice',
            departmentName: 'HR',
            positionName: 'Staff',
            periodMonth: 1,
            periodYear: 2026,
            baseSalary: 5000000,
            allowances: [],
            earnings: [{ label: 'Gaji Pokok', amount: 5000000, category: 'base' }],
            deductions: [],
            reimbursementsTotal: 0,
            thrBonusTotal: 0,
            grossSalary: 5000000,
            bpjsEmployee: 100000,
            bpjsCompany: 200000,
            bpjsKesEmployee: 50000,
            bpjsTkEmployee: 50000,
            pph21Amount: 0,
            totalEarnings: 5000000,
            totalDeductions: 100000,
            netTakeHomePay: 4900000,
            lines: [],
            status: 'approved',
            createdAt: 1000,
          } as never}
        />
      </div>,
    );

    expect(screen.getByLabelText('Buka filter')).toBeInTheDocument();
    expect(screen.getByText('Promotions')).toBeInTheDocument();
    expect(screen.getByText('Doc.pdf')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/notifikasi|notifications/i));
  });
});
