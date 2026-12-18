import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as employeesApi from '../../../main/features/employees/employees.api';
import { renderWithProviders } from '../../test-utils';
import { PayrollProcessForm } from '../../../main/features/payroll/PayrollProcessForm';

describe('features/payroll/PayrollProcessForm', () => {
  it('renders create mode and loads employees', () => {
    vi.spyOn(employeesApi, 'listEmployeesApi').mockResolvedValue({
      items: [],
      pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
    });

    renderWithProviders(
      <PayrollProcessForm mode="create" onCancel={vi.fn()} onSuccess={vi.fn()} />,
    );

    expect(screen.getAllByText(/periode|payroll|cutoff/i).length).toBeGreaterThan(0);
  });
});
