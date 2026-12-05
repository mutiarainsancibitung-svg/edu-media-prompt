import React, { useEffect, useState } from 'react';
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
  noteLabel = '',
  notePlaceholder = '',
  defaultNote = '',
  noteRequired = false,
}) {
  const [note, setNote] = useState(defaultNote || '');

  useEffect(() => {
    if (open) {
      setNote(defaultNote || '');
    }
  }, [open, defaultNote]);

  const handleConfirmClick = () => {
    if (onConfirm) {
      onConfirm(note.trim());
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      icon={AlertTriangle}
      maxWidth="max-w-md"
      headerClass="bg-[#EFF6FF] border-b border-[#BFDBFE] text-[#0F172A]"
    >
      <div className="space-y-4">
        <p className="text-sm text-[#475569] leading-relaxed">{message}</p>

        {noteLabel ? (
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#1E293B]">
              {noteLabel}
              {noteRequired ? <span className="text-rose-500 ml-0.5">*</span> : null}
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder || 'Tulis catatan untuk dikirim di email pengguna...'}
              disabled={loading}
              className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] focus:bg-white px-3.5 py-2.5 text-xs sm:text-sm text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 transition-all resize-none"
            />
          </div>
        ) : null}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="light" onClick={onClose} disabled={loading}>
            Batal
          </Button>
          <Button
            variant={confirmVariant}
            onClick={handleConfirmClick}
            loading={loading}
            disabled={loading || (noteRequired && !note.trim())}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
