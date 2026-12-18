import { useEffect } from 'react';

function syncTableDataLabels(root: ParentNode = document) {
  const tables = root.querySelectorAll('table');
  tables.forEach((table) => {
    if (table.classList.contains('no-mobile-cards')) return;
    const headers = Array.from(table.querySelectorAll('thead th')).map((th) =>
      (th.textContent ?? '').replace(/\s+/g, ' ').trim()
    );
    if (headers.length === 0) return;

    const rows = table.querySelectorAll('tbody tr');
    rows.forEach((tr) => {
      const cells = Array.from(tr.children).filter(
        (el): el is HTMLTableCellElement => el.tagName === 'TD'
      );
      cells.forEach((td, idx) => {
        if (td.colSpan > 1) {
          td.removeAttribute('data-label');
          return;
        }
        const label = headers[idx] ?? '';
        if (label) {
          if (td.getAttribute('data-label') !== label) {
            td.setAttribute('data-label', label);
          }
        } else {
          td.removeAttribute('data-label');
        }
      });
    });
  });
}

/**
 * Menyinkronkan atribut `data-label` dari header `<th>` ke setiap `<td>` secara global
 * agar seluruh tabel otomatis tampil sebagai card berlabel pada layar mobile (`< 768px`).
 */
export function useResponsiveTableLabels() {
  useEffect(() => {
    syncTableDataLabels();

    let rafId = 0;
    const observer = new MutationObserver(() => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        syncTableDataLabels();
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);
}
