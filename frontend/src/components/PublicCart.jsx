import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, X, Plus, Minus, Trash2, MessageCircle } from 'lucide-react';
import { formatPrice } from '../utils/currency';
import { cartSubtotal, buildWhatsAppOrderUrl } from '../utils/cart';
import { getMediaUrl } from '../utils/media';

const PublicCart = ({
  lines,
  itemCount,
  setQuantity,
  removeItem,
  clearCart,
  restaurant,
  currency,
  accent,
}) => {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');

  const subtotal = cartSubtotal(lines);
  const whatsappUrl = buildWhatsAppOrderUrl(lines, {
    restaurant,
    restaurantName: restaurant?.name || 'المطعم',
    currency,
    note,
  });

  return (
    <>
      {/* زر السلة العائم */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-20 left-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg transition-transform active:scale-95"
        style={{ background: `linear-gradient(135deg, ${accent}, ${accent}dd)` }}
        aria-label="سلة الطلب"
      >
        <ShoppingBag className="h-6 w-6" />
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white border-2 border-[#0f0d0a]">
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 300 }}
              className="relative z-10 flex w-full max-w-md max-h-[85vh] flex-col rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#1a1612] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4 shrink-0">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5" style={{ color: accent }} />
                  <h3 className="text-lg font-extrabold text-white">سلة الطلب</h3>
                  {itemCount > 0 && (
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-slate-400">
                      {itemCount} صنف
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-lg"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                {lines.length === 0 ? (
                  <div className="py-12 text-center text-slate-500">
                    <ShoppingBag className="mx-auto h-10 w-10 text-slate-700 mb-3" />
                    <p className="text-sm font-semibold">السلة فارغة</p>
                    <p className="text-xs mt-1">أضف أصنافاً من المنيو</p>
                  </div>
                ) : (
                  lines.map((line) => {
                    const img = getMediaUrl(line.imageUrl);
                    return (
                      <div
                        key={line.itemId}
                        className="flex gap-3 rounded-2xl border border-white/10 bg-white/5 p-3"
                      >
                        {img ? (
                          <img
                            src={img}
                            alt=""
                            className="h-14 w-14 rounded-xl object-cover shrink-0"
                          />
                        ) : (
                          <div
                            className="h-14 w-14 rounded-xl shrink-0 flex items-center justify-center text-lg font-bold text-white/50"
                            style={{ background: `${accent}33` }}
                          >
                            {line.name.charAt(0)}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">{line.name}</h4>
                          <p className="text-xs font-semibold mt-0.5" style={{ color: accent }}>
                            {formatPrice(line.unitPrice, currency)}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setQuantity(line.itemId, line.quantity - 1)}
                              className="p-1 rounded-lg bg-white/10 text-slate-300 hover:bg-white/20"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-sm font-bold text-white w-6 text-center">
                              {line.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQuantity(line.itemId, line.quantity + 1)}
                              className="p-1 rounded-lg bg-white/10 text-slate-300 hover:bg-white/20"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => removeItem(line.itemId)}
                              className="mr-auto p-1 rounded-lg text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-sm font-extrabold text-slate-200 shrink-0 self-center">
                          {formatPrice(line.unitPrice * line.quantity, currency)}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {lines.length > 0 && (
                <div className="border-t border-white/10 px-5 py-4 space-y-4 shrink-0">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-2">
                      ملاحظات على الطلب (اختياري)
                    </label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="مثال: بدون بصل، طاولة 5..."
                      rows={2}
                      className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 resize-none focus:outline-none focus:ring-1"
                      style={{ '--tw-ring-color': `${accent}66` }}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-400">المجموع</span>
                    <span className="text-xl font-extrabold text-white">
                      {formatPrice(subtotal, currency)}
                    </span>
                  </div>

                  {whatsappUrl ? (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center justify-center gap-2 rounded-xl py-4 text-sm font-bold text-white"
                      style={{ background: '#25D366' }}
                    >
                      <MessageCircle className="h-5 w-5" />
                      إرسال الطلب عبر واتساب
                    </a>
                  ) : (
                    <p className="text-center text-xs text-amber-400/90">
                      أضف رقم واتساب المطعم من لوحة التحكم لإرسال الطلب
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={clearCart}
                    className="w-full py-2 text-xs font-semibold text-slate-500 hover:text-rose-400"
                  >
                    إفراغ السلة
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default PublicCart;
