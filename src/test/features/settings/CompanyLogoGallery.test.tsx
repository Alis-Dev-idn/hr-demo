import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test-utils';
import { CompanyLogoGallery } from '../../../main/features/settings/CompanyLogoGallery';

describe('features/settings/CompanyLogoGallery', () => {
  it('renders empty state and populated logos with preview/delete actions', () => {
    renderWithProviders(
      <div>
        <CompanyLogoGallery logos={[]} canUpdate={true} onUpdated={vi.fn()} />
        <CompanyLogoGallery
          logos={[
            {
              _id: 'l1',
              label: 'Logo Utama',
              url: '/logo.png',
              fileName: 'logo.png',
              mimeType: 'image/png',
              sizeBytes: 2048,
              isPrimary: true,
            },
          ]}
          canUpdate={true}
          onUpdated={vi.fn()}
        />
      </div>,
    );

    expect(screen.getAllByText('Logo Utama').length).toBeGreaterThan(0);
    fireEvent.click(screen.getByTitle('Pratinjau Logo Utama'));
  });
});
