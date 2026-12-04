import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';

export default function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Konfirmasi Tindakan',
  message,
  confirmLabel = 'Lanjutkan',
  confirmVariant = 'danger',
  loading = false,
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      icon={AlertTriangle}
      maxWidth="max-w-md"
      headerClass="bg-[#FBECE2] border-b border-[#F0CEB9] text-[#221F1D]"
    >
      <div className="space-y-5">
        <p className="text-sm text-[#6C6259] leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2.5">
          <Button variant="light" onClick={onClose} disabled={loading}>
            Batal
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
