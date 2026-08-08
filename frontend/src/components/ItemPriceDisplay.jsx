import React from 'react';
import { formatPrice } from '../utils/currency';
import { computeFinalPrice } from '../utils/discount';

/**
 * عرض السعر: الأصلي مشطوب + السعر بعد الخصم عند وجود خصم.
 */
const ItemPriceDisplay = ({
  item,
  currency = 'SYP',
  size = 'sm',
  accentColor,
  className = '',
}) => {
  const { finalPrice, hasDiscount } = computeFinalPrice(
    item.price,
    item.discount_type,
    item.discount_value
  );

  const useApiFinal =
    item.has_discount && item.final_price != null && !Number.isNaN(parseFloat(item.final_price));
  const displayFinal = useApiFinal ? parseFloat(item.final_price) : finalPrice;
  const showDiscount = item.has_discount ?? hasDiscount;

  if (!showDiscount) {
    return (
      <span className={`font-extrabold text-slate-200 ${size === 'lg' ? 'text-2xl' : 'text-sm'} ${className}`}>
        {formatPrice(item.price, currency)}
      </span>
    );
  }

  return (
    <div className={`flex flex-col items-end gap-0.5 ${className}`}>
      <span
        className={`text-slate-500 line-through ${size === 'lg' ? 'text-sm' : 'text-[11px]'}`}
      >
        {formatPrice(item.price, currency)}
      </span>
      <span
        className={`font-extrabold ${size === 'lg' ? 'text-2xl' : 'text-sm'}`}
        style={accentColor ? { color: accentColor } : undefined}
      >
        {formatPrice(displayFinal, currency)}
      </span>
    </div>
  );
};

export default ItemPriceDisplay;
