import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../../main/config/i18n/context';
import {
  UnsavedChangesBlocker,
  UnsavedChangesProvider,
  useUnsavedChanges,
} from '../../main/lib/unsaved-changes';

const mockProceed = vi.fn();
const mockReset = vi.fn();
let blockerState: 'unblocked' | 'blocked' = 'unblocked';

vi.mock('react-router-dom', () => ({
  useBlocker: () => ({
    state: blockerState,
    proceed: mockProceed,
    reset: mockReset,
  }),
}));

function DirtyChild({ dirty }: { dirty: boolean }) {
  useUnsavedChanges(dirty);
  return <div>child</div>;
}

describe('lib/unsaved-changes', () => {
  it('tracks dirty state and renders blocker dialog when blocked', () => {
    blockerState = 'blocked';
    render(
      <LanguageProvider>
        <UnsavedChangesProvider>
          <DirtyChild dirty={true} />
          <UnsavedChangesBlocker />
        </UnsavedChangesProvider>
      </LanguageProvider>,
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
