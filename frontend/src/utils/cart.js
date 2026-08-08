import { computeFinalPrice } from './discount';
import { formatPrice } from './currency';

export const getItemUnitPrice = (item) => {
  const { finalPrice, hasDiscount } = computeFinalPrice(
    item.price,
    item.discount_type,
    item.discount_value
  );
  if (item.has_discount && item.final_price != null) {
    return parseFloat(item.final_price);
  }
  return hasDiscount ? finalPrice : parseFloat(item.price);
};

export const cartLineTotal = (line) => line.unitPrice * line.quantity;

export const cartSubtotal = (lines) =>
  lines.reduce((sum, line) => sum + cartLineTotal(line), 0);

export const buildCartWhatsAppMessage = (lines, { restaurantName, currency, note }) => {
  const total = cartSubtotal(lines);
  let msg = `مرحباً، أود تقديم طلب من *${restaurantName}*:\n\n`;

  lines.forEach((line, i) => {
    const lineTotal = formatPrice(cartLineTotal(line), currency);
    const unit = formatPrice(line.unitPrice, currency);
    msg += `${i + 1}. *${line.name}* × ${line.quantity}\n   ${unit} — الإجمالي: ${lineTotal}\n`;
  });

  msg += `\n*المجموع الكلي: ${formatPrice(total, currency)}*`;
  if (note?.trim()) {
    msg += `\n\n📝 ملاحظات:\n${note.trim()}`;
  }
  msg += '\n\nشكراً لكم!';
  return msg;
};

export const getWhatsAppPhone = (restaurant) => {
  const raw = restaurant?.whatsapp || restaurant?.phone || '';
  return raw.replace(/\D/g, '');
};

export const buildWhatsAppOrderUrl = (lines, options) => {
  const phone = getWhatsAppPhone(options.restaurant);
  if (!phone || lines.length === 0) return null;
  const text = buildCartWhatsAppMessage(lines, options);
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
};
