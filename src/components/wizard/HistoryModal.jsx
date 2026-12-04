import React from 'react';
import { History, Copy, Trash2, UploadCloud, Clock } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

export default function HistoryModal({ open, onClose, history = [], onLoadItem, onDeleteItem, onClearAll, onCopyPrompt }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Riwayat Prompt Tersimpan"
      subtitle={`Menyimpan hingga 20 prompt terakhir di browser ini (${history.length}/20).`}
      icon={History}
      maxWidth="max-w-2xl"
      headerRight={
        history.length > 0 ? (
          <Button size="xs" variant="danger" icon={Trash2} onClick={onClearAll}>
            Hapus Semua
          </Button>
        ) : null
      }
    >
      {history.length === 0 ? (
        <div className="text-center py-12 space-y-2.5">
          <History className="w-10 h-10 text-[#C8B9A8] mx-auto" />
          <div className="text-sm font-extrabold text-[#0F172A]">Belum ada riwayat prompt</div>
          <p className="text-xs text-[#475569] max-w-sm mx-auto">
            Setiap kali Anda men-generate prompt di Langkah 5, hasilnya akan otomatis tercatat di sini agar mudah dipakai ulang.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((item) => (
            <div key={item.id} className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone="orange">{item.mediaType}</Badge>
                    <Badge tone="blue">{item.targetAI}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#475569]">
                      <Clock className="w-3 h-3" />
                      {item.timestamp}
                    </span>
                  </div>
                  <div className="text-sm font-extrabold text-[#0F172A] truncate">
                    {item.topik || item.mapel || 'Tanpa topik'}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button size="xs" variant="light" icon={Copy} onClick={() => onCopyPrompt?.(item.prompt)}>
                    Salin
                  </Button>
                  <Button
                    size="xs"
                    variant="soft"
                    icon={UploadCloud}
                    onClick={() => {
                      onLoadItem?.(item);
                      onClose?.();
                    }}
                  >
                    Muat
                  </Button>
                  <Button
                    size="xs"
                    variant="danger"
                    icon={Trash2}
                    onClick={() => onDeleteItem?.(item.id)}
                    aria-label="Hapus riwayat"
                  />
                </div>
              </div>

              <pre className="rounded-xl bg-white border border-[#E2E8F0] p-2.5 text-[11px] text-[#1E293B] font-mono whitespace-pre-wrap line-clamp-3 overflow-hidden">
                {item.prompt}
              </pre>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
