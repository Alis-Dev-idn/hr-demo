import { fireEvent, screen } from '@testing-library/react';
import { Home } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import {
  AlertBanner,
  CardToolbar,
  ColorPickerField,
  EmptyState,
  FileUploadField,
  FormField,
  LanguageSwitcher,
  NavItem,
  PageHeader,
  Pagination,
  PromotionSignalBadge,
  QuotaMeter,
  RejectReasonModal,
  SearchInput,
  Tabs,
  UserChip,
} from '../../../main/components/molecules/index';

describe('components/molecules', () => {
  it('renders AlertBanner, CardToolbar, EmptyState, FormField, PageHeader, UserChip', () => {
    renderWithProviders(
      <div>
        <AlertBanner variant="error" message="Failed" />
        <AlertBanner variant="success" message="Done" />
        <CardToolbar title="Toolbar" actions={<button type="button">Add</button>} />
        <EmptyState icon={<Home />} title="No Data" description="Empty" />
        <FormField label="Email" error="Required" htmlFor="email">
          <input id="email" />
        </FormField>
        <PageHeader title="Title" subtitle="Sub" actions={<span>Act</span>} />
        <UserChip username="Alice" roles={['Admin']} />
      </div>,
    );

    expect(screen.getByText('Failed')).toBeInTheDocument();
    expect(screen.getByText('No Data')).toBeInTheDocument();
    expect(screen.getByText('Required')).toBeInTheDocument();
    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('handles LanguageSwitcher, NavItem, Pagination, PromotionSignalBadge, QuotaMeter, SearchInput, Tabs', () => {
    const onPage = vi.fn();
    const onSearch = vi.fn();
    const onTab = vi.fn();

    renderWithProviders(
      <div>
        <LanguageSwitcher />
        <NavItem to="/dashboard" label="Dashboard" icon={<Home />} />
        <Pagination
          page={1}
          totalPages={3}
          total={30}
          limit={10}
          summaryText="1-10 of 30"
          prevLabel="Prev"
          nextLabel="Next"
          onPageChange={onPage}
        />
        <PromotionSignalBadge signal="red" daysRemaining={5} />
        <PromotionSignalBadge signal="yellow" daysRemaining={15} />
        <PromotionSignalBadge signal="green" daysRemaining={60} />
        <QuotaMeter title="Users" quotaInfo={{ limit: 10, used: 8, remaining: 2, isExceeded: false }} />
        <QuotaMeter title="Unlimited" quotaInfo={{ limit: null, used: 5, remaining: null, isExceeded: false }} />
        <SearchInput value="abc" onChange={onSearch} placeholder="Search..." />
        <Tabs
          items={[
            { id: 't1', label: 'Tab 1' },
            { id: 't2', label: 'Tab 2', badge: 2 },
          ]}
          activeId="t1"
          onChange={onTab}
        />
      </div>,
    );

    fireEvent.click(screen.getByText('Tab 2'));
    expect(onTab).toHaveBeenCalledWith('t2');

    fireEvent.change(screen.getByPlaceholderText('Search...'), { target: { value: 'xyz' } });
    expect(screen.getByDisplayValue('xyz')).toBeInTheDocument();
  });

  it('renders ColorPickerField, FileUploadField, and RejectReasonModal', () => {
    const onColor = vi.fn();
    const onFile = vi.fn();
    const onCancel = vi.fn();
    const onSubmit = vi.fn();

    renderWithProviders(
      <div>
        <ColorPickerField label="Primary" value="#155e3b" onChange={onColor} />
        <FileUploadField label="Upload" onFileChange={onFile} />
        <RejectReasonModal isOpen={true} onCancel={onCancel} onConfirm={onSubmit} targetLabel="Item 1" />
      </div>,
    );

    expect(screen.getByText('Primary')).toBeInTheDocument();
    expect(screen.getByText(/Item 1/)).toBeInTheDocument();
  });
});
