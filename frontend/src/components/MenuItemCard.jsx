import React from 'react';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { getMediaUrl } from '../utils/media';
import { getDiscountLabel } from '../utils/discount';
import ItemPriceDisplay from './ItemPriceDisplay';

const MenuItemCard = ({
  item,
  viewMode = 'grid',
  currency,
  accent,
  CatIcon,
  onSelect,
  onAddToCart,
  layoutIdPrefix = 'card',
  className = '',
}) => {
  const imgUrl = getMediaUrl(item.image_url);
  const layoutId = `${layoutIdPrefix}-${item.id}`;

  if (viewMode === 'list') {
    return (
      <motion.article
        layoutId={layoutId}
        onClick={() => onSelect(item)}
        className={`relative flex gap-3 rounded-2xl border border-white/10 bg-[#1a1612]/60 p-3 cursor-pointer active:scale-[0.99] transition-all hover:border-white/20 ${className}`}
      >
        <div className="relative h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-slate-900/50">
          {item.has_discount && (
            <span className="absolute top-1 right-1 z-10 rounded-md bg-rose-500 px-1.5 py-0.5 text-[9px] font-bold text-white">
              {getDiscountLabel(item.discount_type, item.discount_value)}
            </span>
          )}
          {imgUrl ? (
            <img src={imgUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center"
              style={{ background: `linear-gradient(145deg, ${accent}22, #1a1612)` }}
            >
              <CatIcon className="h-6 w-6 text-slate-600" />
            </div>
          )}
        </div>
        <div className="flex flex-1 min-w-0 flex-col gap-0.5">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug">{item.name}</h4>
            {item.is_featured && (
              <span className="shrink-0 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-bold text-amber-400">
                مميز
              </span>
            )}
          </div>
          {item.description && (
            <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
          )}
          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            <ItemPriceDisplay item={item} currency={currency} size="sm" accentColor={accent} />
            <button
              type="button"
              onClick={(e) => onAddToCart(item, e)}
              className="shrink-0 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md active:scale-95"
              style={{ background: accent }}
              aria-label={`أضف ${item.name} للسلة`}
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.article>
    );
  }

  return (
    <motion.article
      layoutId={layoutId}
      onClick={() => onSelect(item)}
      className={`relative flex flex-col rounded-2xl border border-white/10 bg-[#1a1612]/60 overflow-hidden cursor-pointer active:scale-[0.98] transition-transform hover:border-white/20 ${className}`}
    >
      <div className="relative aspect-square bg-slate-900/50">
        {item.has_discount && (
          <span className="absolute top-2 right-2 z-10 rounded-lg bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            {getDiscountLabel(item.discount_type, item.discount_value)}
          </span>
        )}
        {item.is_featured && (
          <span className="absolute top-2 left-2 z-10 rounded-lg bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
            مميز
          </span>
        )}
        {imgUrl ? (
          <img src={imgUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ background: `linear-gradient(145deg, ${accent}22, #1a1612)` }}
          >
            <CatIcon className="h-8 w-8 text-slate-600" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3 gap-1">
        <h4 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug">{item.name}</h4>
        {item.description && (
          <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">{item.description}</p>
        )}
        <div className="mt-auto pt-2 flex items-end justify-between gap-1">
          <ItemPriceDisplay
            item={item}
            currency={currency}
            size="sm"
            accentColor={accent}
            className="items-start"
          />
          <button
            type="button"
            onClick={(e) => onAddToCart(item, e)}
            className="shrink-0 flex h-9 w-9 items-center justify-center rounded-xl text-white shadow-md active:scale-95"
            style={{ background: accent }}
            aria-label={`أضف ${item.name} للسلة`}
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>
    </motion.article>
  );
};

export default MenuItemCard;
