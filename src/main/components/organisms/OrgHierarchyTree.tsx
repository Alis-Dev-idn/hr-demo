import { ChevronDown, ChevronUp, GitBranch, Pencil, Users } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge } from '../atoms';
import { EmptyState } from '../molecules';
import type { EmployeeDto } from '../../features/employees/employees.schema';

interface OrgHierarchyTreeProps {
  items: EmployeeDto[];
  canUpdate?: boolean;
  onEditTeam?: (leaderId: string) => void;
  noDepartmentLabel?: string;
}

const BUNDLE_THRESHOLD = 3;
const PREVIEW_LEAF_COUNT = 2;

export function OrgHierarchyTree({
  items,
  canUpdate = false,
  onEditTeam,
  noDepartmentLabel = 'Tanpa Departemen',
}: OrgHierarchyTreeProps) {
  const [expandedBundles, setExpandedBundles] = useState<Set<string>>(() => new Set());

  const { rootLeaders, childrenByManagerId } = useMemo(() => {
    const childrenMap = new Map<string, EmployeeDto[]>();
    const empById = new Map(items.map((e) => [e.id, e]));

    for (const emp of items) {
      if (emp.managerId && empById.has(emp.managerId)) {
        const list = childrenMap.get(emp.managerId) ?? [];
        list.push(emp);
        childrenMap.set(emp.managerId, list);
      }
    }

    const roots = items.filter((emp) => {
      const hasChildren = (childrenMap.get(emp.id)?.length ?? 0) > 0;
      const hasValidManager = Boolean(emp.managerId && empById.has(emp.managerId));
      return hasChildren && !hasValidManager;
    });

    return {
      rootLeaders: roots,
      childrenByManagerId: childrenMap,
    };
  }, [items]);

  const toggleBundle = (leaderId: string) => {
    setExpandedBundles((prev) => {
      const next = new Set(prev);
      if (next.has(leaderId)) next.delete(leaderId);
      else next.add(leaderId);
      return next;
    });
  };

  const renderEmployeeCard = (emp: EmployeeDto, isLeader: boolean, directCount: number) => (
    <div
      className={`relative w-48 shrink-0 rounded-xl border bg-white p-2.5 text-left shadow-sm transition-shadow hover:shadow-md ${
        isLeader ? 'border-primary/40 ring-1 ring-primary/10' : 'border-border'
      }`}
    >
      <div className="flex items-start justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
              isLeader ? 'bg-primary' : 'bg-tertiary'
            }`}
            aria-hidden="true"
          />
          <p className="truncate font-display text-xs font-bold text-neutral" title={emp.fullName}>
            {emp.fullName}
          </p>
        </div>
        {canUpdate && isLeader && onEditTeam ? (
          <button
            type="button"
            onClick={() => onEditTeam(emp.id)}
            aria-label={`Ubah tim ${emp.fullName}`}
            className="shrink-0 rounded-md p-1 text-primary transition-colors hover:bg-primary/10"
          >
            <Pencil className="h-3 w-3" />
          </button>
        ) : null}
      </div>
      <p
        className="mt-0.5 truncate pl-3.5 text-xs font-medium text-neutral/70"
        title={emp.position?.name ?? '—'}
      >
        {emp.position?.name ?? '—'}
      </p>
      <div className="mt-1.5 flex items-center justify-between gap-1 pl-3.5">
        <span className="truncate text-[11.5px] text-neutral/60">
          {emp.department?.name ?? noDepartmentLabel}
        </span>
        {isLeader ? (
          <Badge variant="primary" className="px-1.5 py-0 text-[11.5px] tabular-nums">
            {directCount} tim
          </Badge>
        ) : (
          <span className="shrink-0 text-[11.5px] tabular-nums text-neutral/55">
            {emp.employeeNumber}
          </span>
        )}
      </div>
    </div>
  );

  const renderTreeBranch = (node: EmployeeDto, visited: Set<string>) => {
    const children = (childrenByManagerId.get(node.id) ?? []).filter((c) => !visited.has(c.id));
    const nextVisited = new Set(visited);
    nextVisited.add(node.id);

    const isExpanded = expandedBundles.has(node.id);
    const subLeaders = children.filter((c) => (childrenByManagerId.get(c.id)?.length ?? 0) > 0);
    const leafChildren = children.filter((c) => (childrenByManagerId.get(c.id)?.length ?? 0) === 0);

    const shouldBundleLeaves =
      !isExpanded && children.length > BUNDLE_THRESHOLD && leafChildren.length > 1;

    const visibleLeaves = shouldBundleLeaves
      ? leafChildren.slice(0, subLeaders.length > 0 ? 0 : PREVIEW_LEAF_COUNT)
      : isExpanded && children.length > BUNDLE_THRESHOLD
        ? []
        : leafChildren;

    const bundledLeaves = shouldBundleLeaves
      ? leafChildren.slice(subLeaders.length > 0 ? 0 : PREVIEW_LEAF_COUNT)
      : [];

    const treeRowNodes = [...subLeaders, ...visibleLeaves];
    const hasBundleCard = bundledLeaves.length > 0;
    const isExpandedGrid = isExpanded && children.length > BUNDLE_THRESHOLD && leafChildren.length > 0;
    const totalColumns = treeRowNodes.length + (hasBundleCard ? 1 : 0) + (isExpandedGrid ? 1 : 0);

    return (
      <div key={node.id} className="flex flex-col items-center">
        {renderEmployeeCard(node, children.length > 0, children.length)}

        {children.length > 0 ? (
          <>
            {/* Garis vertikal turun dari induk */}
            <div className="h-5 w-px bg-primary/35" aria-hidden="true" />

            {/* Jika anak <= 3 atau sedang mode tree standar */}
            <div className="flex items-start justify-center">
              {treeRowNodes.map((child, idx) => {
                const isFirst = idx === 0;
                const isLast = idx === totalColumns - 1;
                return (
                  <div key={child.id} className="relative flex flex-col items-center px-2 pt-5">
                    {/* Konektor horizontal antar saudara */}
                    {totalColumns > 1 ? (
                      <div
                        className={`absolute top-0 h-px bg-primary/35 ${
                          isFirst
                            ? 'left-1/2 right-0'
                            : isLast
                              ? 'left-0 right-1/2'
                              : 'left-0 right-0'
                        }`}
                        aria-hidden="true"
                      />
                    ) : null}
                    {/* Garis vertikal masuk ke anak */}
                    <div
                      className="absolute top-0 left-1/2 h-5 w-px -translate-x-1/2 bg-primary/35"
                      aria-hidden="true"
                    />
                    {renderTreeBranch(child, nextVisited)}
                  </div>
                );
              })}

              {/* Kartu Bundle Grup ketika bawahan > 3 */}
              {hasBundleCard ? (
                <div className="relative flex flex-col items-center px-2 pt-5">
                  {totalColumns > 1 ? (
                    <div
                      className={`absolute top-0 h-px bg-primary/35 ${
                        treeRowNodes.length === 0 ? 'left-1/2 right-1/2' : 'left-0 right-1/2'
                      }`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <div
                    className="absolute top-0 left-1/2 h-5 w-px -translate-x-1/2 bg-primary/35"
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    aria-expanded={false}
                    onClick={() => toggleBundle(node.id)}
                    className="group relative flex w-48 flex-col items-start rounded-xl border border-dashed border-primary/50 bg-primary/5 p-2.5 text-left transition-all hover:border-primary hover:bg-primary/10 active:scale-95"
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-primary">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        +{bundledLeaves.length} Anggota Tim
                      </span>
                      <ChevronDown
                        className="h-3.5 w-3.5 text-primary transition-transform group-hover:translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1 line-clamp-1 text-xs text-neutral/65">
                      {bundledLeaves
                        .slice(0, 2)
                        .map((m) => m.fullName.split(' ')[0])
                        .join(', ')}
                      {bundledLeaves.length > 2 ? ', ...' : ''}
                    </p>
                    <span className="mt-1.5 text-[11.5px] font-semibold text-primary/80">
                      Klik untuk tampilkan semua
                    </span>
                  </button>
                </div>
              ) : null}

              {/* Expanded Bundle Grid */}
              {isExpandedGrid ? (
                <div className="relative flex flex-col items-center px-2 pt-5">
                  {totalColumns > 1 ? (
                    <div
                      className={`absolute top-0 h-px bg-primary/35 ${
                        treeRowNodes.length === 0 ? 'left-1/2 right-1/2' : 'left-0 right-1/2'
                      }`}
                      aria-hidden="true"
                    />
                  ) : null}
                  <div
                    className="absolute top-0 left-1/2 h-5 w-px -translate-x-1/2 bg-primary/35"
                    aria-hidden="true"
                  />
                  <div className="rounded-2xl border border-primary/30 bg-surface/60 p-3">
                    <div className="mb-2 flex items-center justify-between gap-3">
                      <span className="text-xs font-bold text-primary">
                        {leafChildren.length} Anggota Tim
                      </span>
                      <button
                        type="button"
                        aria-expanded={true}
                        onClick={() => toggleBundle(node.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border bg-white px-2 py-0.5 text-xs font-semibold text-neutral/75 hover:bg-primary/10 hover:text-primary"
                      >
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ringkas</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {leafChildren.map((leaf) => (
                        <div key={leaf.id}>{renderEmployeeCard(leaf, false, 0)}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </div>
    );
  };

  if (rootLeaders.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-white p-6">
        <EmptyState
          icon={<GitBranch className="h-5 w-5" />}
          title="Belum ada struktur tim"
          description={
            canUpdate
              ? "Belum ada atasan dan bawahan yang terhubung. Gunakan tombol 'Atur Tim / Bawahan' untuk membentuk struktur tim."
              : 'Belum ada struktur tim yang dibentuk.'
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-border bg-surface/35 p-4 sm:p-6">
        <div className="inline-flex min-w-full flex-col items-center gap-8">
          {rootLeaders.map((root) => renderTreeBranch(root, new Set()))}
        </div>
      </div>
    </div>
  );
}
