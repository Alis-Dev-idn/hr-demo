import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useResponsiveTableLabels } from '../../main/lib/responsive-table';

function TableHarness() {
  useResponsiveTableLabels();
  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Role</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Alice</td>
            <td>Admin</td>
          </tr>
          <tr>
            <td colSpan={2}>Empty</td>
          </tr>
        </tbody>
      </table>
      <table className="no-mobile-cards">
        <thead>
          <tr>
            <th>Skip</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Ignored</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

describe('lib/responsive-table', () => {
  it('sets data-label from headers and skips colSpan > 1 and no-mobile-cards', () => {
    const { container } = render(<TableHarness />);
    const cells = container.querySelectorAll('table:not(.no-mobile-cards) tbody td');
    expect(cells[0]?.getAttribute('data-label')).toBe('Name');
    expect(cells[1]?.getAttribute('data-label')).toBe('Role');
    expect(cells[2]?.hasAttribute('data-label')).toBe(false);

    const ignoredCell = container.querySelector('table.no-mobile-cards tbody td');
    expect(ignoredCell?.hasAttribute('data-label')).toBe(false);
  });
});
