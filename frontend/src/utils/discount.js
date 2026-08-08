/**
 * حساب السعر النهائي بعد الخصم (السعر الأصلي لا يُعدَّل).
 * @returns {{ finalPrice: number, hasDiscount: boolean, savings: number }}
 */
export const computeFinalPrice = (price, discountType, discountValue) => {
  const base = parseFloat(price);
  if (Number.isNaN(base) || base <= 0) {
    return { finalPrice: base, hasDiscount: false, savings: 0 };
  }

  const type = discountType?.toLowerCase();
  const value = parseFloat(discountValue);

  if (!type || Number.isNaN(value) || value <= 0) {
    return { finalPrice: base, hasDiscount: false, savings: 0 };
  }

  let final;
  if (type === 'percent') {
    final = base - base * (Math.min(value, 100) / 100);
  } else if (type === 'fixed') {
    final = base - value;
  } else {
    return { finalPrice: base, hasDiscount: false, savings: 0 };
  }

  final = Math.max(final, 0.01);
  const rounded = Math.round(final * 100) / 100;
  return {
    finalPrice: rounded,
    hasDiscount: rounded < base,
    savings: Math.round((base - rounded) * 100) / 100,
  };
};

export const getDiscountLabel = (discountType, discountValue) => {
  if (!discountType || !discountValue) return '';
  if (discountType === 'percent') return `خصم ${parseFloat(discountValue)}%`;
  return 'خصم';
};
