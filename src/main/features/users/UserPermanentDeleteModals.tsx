import { Trash2 } from 'lucide-react';
import { Button, Input } from '../../components/atoms';
import { AlertBanner, FormField } from '../../components/molecules';
import { ConfirmDialog, Modal } from '../../components/organisms';
import type { PermanentDeleteImpactDto } from './users.api';

interface UserPermanentDeleteModalsProps {
  username?: string;
  impact: PermanentDeleteImpactDto | null;
  isStep1Open: boolean;
  isStep2Open: boolean;
  confirmText: string;
  isDeleting: boolean;
  cancelLabel: string;
  onConfirmTextChange: (val: string) => void;
  onCloseStep1: () => void;
  onProceedToStep2: () => void;
  onCloseStep2: () => void;
  onConfirmDelete: () => void;
}

export function UserPermanentDeleteModals({
  username,
  impact,
  isStep1Open,
  isStep2Open,
  confirmText,
  isDeleting,
  cancelLabel,
  onConfirmTextChange,
  onCloseStep1,
  onProceedToStep2,
  onCloseStep2,
  onConfirmDelete,
}: Readonly<UserPermanentDeleteModalsProps>) {
  return (
    <>
      <ConfirmDialog
        isOpen={isStep1Open}
        variant="danger"
        icon={<Trash2 className="h-5 w-5" aria-hidden="true" />}
        title={`Hapus Permanen @${username ?? ''}?`}
        description={
          impact
            ? `Aksi ini akan menghapus akun @${impact.username} beserta ${impact.subUserCount} sub-user di bawah hierarkinya (total ${impact.totalUsersAffected} akun) dan melepas relasi ${impact.linkedEmployeeCount} pegawai terkait. Data yang dihapus tidak dapat dipulihkan.`
            : 'Aksi ini akan menghapus akun beserta seluruh hierarkinya secara permanen dan tidak dapat dipulihkan.'
        }
        confirmLabel="Lanjutkan Konfirmasi"
        cancelLabel={cancelLabel}
        onConfirm={onProceedToStep2}
        onCancel={onCloseStep1}
      />

      <Modal
        isOpen={isStep2Open}
        title="Konfirmasi Akhir Hapus Permanen"
        size="sm"
        onClose={() => {
          if (!isDeleting) onCloseStep2();
        }}
      >
        <div className="space-y-4">
          <AlertBanner
            variant="error"
            message={`Penghapusan permanen akan menghapus ${impact?.totalUsersAffected ?? 1} akun dan melepas ${impact?.linkedEmployeeCount ?? 0} relasi pegawai.`}
          />
          <FormField
            id="permanent-delete-username-confirm"
            label={`Ketik username "${username ?? ''}" untuk mengonfirmasi:`}
            required
          >
            <Input
              id="permanent-delete-username-confirm"
              value={confirmText}
              onChange={(e) => onConfirmTextChange(e.target.value)}
              placeholder={username ?? ''}
              autoComplete="off"
              disabled={isDeleting}
            />
          </FormField>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              disabled={isDeleting}
              onClick={onCloseStep2}
            >
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant="danger"
              isLoading={isDeleting}
              disabled={isDeleting || !username || confirmText.trim() !== username}
              onClick={onConfirmDelete}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              <span>Hapus Permanen Sekarang</span>
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
