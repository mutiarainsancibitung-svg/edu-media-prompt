import React from 'react';
import { ArrowLeftRight, Sparkles } from 'lucide-react';
import { MEDIA_LIST } from '../../data/mediaCatalog';
import Button from '../ui/Button';
import Badge from '../ui/Badge';

const ICON_BG_BY_CATEGORY = {
  ready: 'bg-[#D96B27] text-white',
  games: 'bg-[#F4B73F] text-[#221F1D]',
  interactive: 'bg-[#4B8C84] text-white',
  content: 'bg-[#5E8285] text-white',
};

export default function MediaBanner({ selectedMedia, onChangeMedia }) {
  const item = MEDIA_LIST.find((m) => m.id === selectedMedia);
  if (!item) return null;
  const Icon = item.Icon || Sparkles;
  const iconStyle = ICON_BG_BY_CATEGORY[item.category] || ICON_BG_BY_CATEGORY.ready;

  return (
    <div className="bg-white border border-[#EAE0D5] rounded-2xl p-4 sm:p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5 min-w-0">
        <div className={`w-12 h-12 rounded-xl ${iconStyle} flex items-center justify-center shadow-xs shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A4716]">Media Terpilih</span>
            <Badge tone="orange">{item.categoryLabel}</Badge>
          </div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#221F1D] truncate mt-0.5">{item.title}</h2>
          <p className="text-xs text-[#6C6259] line-clamp-1">{item.description}</p>
        </div>
      </div>

      <Button variant="outline" size="sm" icon={ArrowLeftRight} onClick={onChangeMedia} className="shrink-0">
        Ganti Media
      </Button>
    </div>
  );
}
