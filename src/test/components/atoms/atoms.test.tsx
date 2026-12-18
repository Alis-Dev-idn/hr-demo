import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import {
  Badge,
  BrandLogo,
  Button,
  Card,
  Checkbox,
  CurrencyInput,
  DatePicker,
  Input,
  Select,
  Skeleton,
  Spinner,
  Switch,
  TimePicker,
} from '../../../main/components/atoms/index';

describe('components/atoms', () => {
  it('renders Badge, BrandLogo, Card, Skeleton, Spinner', () => {
    renderWithProviders(
      <div>
        <Badge variant="success">Active</Badge>
        <Badge variant="danger">Error</Badge>
        <Badge variant="warning">Warn</Badge>
        <BrandLogo />
        <Card className="p-2">CardBody</Card>
        <Skeleton className="h-4 w-4" />
        <Spinner size="sm" />
        <Spinner size="lg" />
      </div>,
    );
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(screen.getByText('CardBody')).toBeInTheDocument();
  });

  it('handles Button, Input, Checkbox, Switch, CurrencyInput', () => {
    const onClick = vi.fn();
    const onCheck = vi.fn();
    const onSwitch = vi.fn();
    const onCurrency = vi.fn();

    renderWithProviders(
      <div>
        <Button onClick={onClick} isLoading={false}>
          Save
        </Button>
        <Button isLoading>Loading</Button>
        <Input aria-label="name" defaultValue="Alice" />
        <Checkbox aria-label="agree" checked={false} onChange={onCheck} />
        <Switch label="Enable" checked={true} onChange={onSwitch} />
        <CurrencyInput aria-label="salary" value={100000} onChange={onCurrency} />
      </div>,
    );

    fireEvent.click(screen.getByText('Save'));
    expect(onClick).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByLabelText('agree'));
    expect(onCheck).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('switch'));
    expect(onSwitch).toHaveBeenCalledWith(false);

    fireEvent.change(screen.getByLabelText('salary'), { target: { value: '250000' } });
    expect(onCurrency).toHaveBeenCalledWith('250000');
  });

  it('renders Select, DatePicker, and TimePicker and opens popovers', () => {
    const onSelect = vi.fn();
    const onDate = vi.fn();
    const onTime = vi.fn();

    renderWithProviders(
      <div>
        <Select
          aria-label="dept"
          value="d1"
          onChange={onSelect}
          options={[
            { value: 'd1', label: 'HR' },
            { value: 'd2', label: 'IT' },
          ]}
        />
        <DatePicker value="2026-01-15" onChange={onDate} />
        <TimePicker value="09:00" onChange={onTime} />
      </div>,
    );

    expect(screen.getByText('HR')).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' });
    expect(screen.getByText('IT')).toBeInTheDocument();
    fireEvent.click(screen.getByText('IT'));
    expect(onSelect).toHaveBeenCalledWith('d2');

    fireEvent.click(screen.getByText('15 Jan 2026'));
    fireEvent.click(screen.getByText('09:00'));
    expect(screen.getByText('09:00')).toBeInTheDocument();
  });
});
