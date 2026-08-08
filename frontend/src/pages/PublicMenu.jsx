import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import {
  Search,
  Loader2,
  ArrowRight,
  Info,
  AlertTriangle,
  X,
  Share2,
  Phone,
  MapPin,
  Clock,
  MessageCircle,
  Plus,
  ShoppingBag,
  LayoutGrid,
  List,
  Sparkles,
  Tag,
  Star,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { getMediaUrl } from '../utils/media';
import ItemPriceDisplay from '../components/ItemPriceDisplay';
import MenuItemCard from '../components/MenuItemCard';
import { resolveCategoryIcon } from '../utils/categoryIcons';
import useCart from '../hooks/useCart';
import PublicCart from '../components/PublicCart';
import MenuFoodIconsBackground from '../components/MenuFoodIconsBackground';

const PublicMenu = () => {
  const { slug } = useParams();
  const [menuData, setMenuData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showInfo, setShowInfo] = useState(false);
  const [shareTip, setShareTip] = useState('');
  const [cartTip, setCartTip] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [offersOnly, setOffersOnly] = useState(false);

  const { lines: cartLines, itemCount, addItem, setQuantity, removeItem, clearCart } = useCart(slug);

  const categoryRefs = useRef({});
  const tabsRef = useRef(null);
  const isScrollingRef = useRef(false);

  useEffect(() => {
    const fetchPublicMenu = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get(`/menu/${slug}`);
        if (res.data.success) {
          setMenuData(res.data.data);
          if (res.data.data.categories.length > 0) {
            setActiveTab(res.data.data.categories[0].id);
          }
        }
      } catch (err) {
        setError(err.response?.data?.message || 'تعذّر تحميل المنيو الرقمي.');
      } finally {
        setLoading(false);
      }
    };

    if (slug) fetchPublicMenu();
  }, [slug]);

  const categories = menuData?.categories ?? [];
  const restaurant = menuData?.restaurant;
  const accent = restaurant?.accent_color || '#d97706';
  const currency = 'SYP';

  const filteredCategories = useMemo(() => {
    if (!menuData) return [];
    const q = searchQuery.trim().toLowerCase();
    return categories
      .map((cat) => {
        const items = cat.items.filter(
          (item) => {
            if (offersOnly && !item.has_discount) return false;
            return (
              !q ||
              item.name.toLowerCase().includes(q) ||
              (item.description && item.description.toLowerCase().includes(q))
            );
          }
        );
        return { ...cat, items };
      })
      .filter((cat) => cat.items.length > 0);
  }, [categories, menuData, searchQuery, offersOnly]);

  const featuredItems = useMemo(() => {
    if (!menuData || searchQuery || offersOnly) return [];
    return categories.flatMap((cat) =>
      cat.items
        .filter((item) => item.is_featured)
        .map((item) => ({ ...item, categoryIcon: cat.icon, categoryName: cat.name }))
    );
  }, [categories, menuData, searchQuery, offersOnly]);

  const offerCount = useMemo(() => {
    if (!menuData) return 0;
    return categories.reduce(
      (n, cat) => n + cat.items.filter((item) => item.has_discount).length,
      0
    );
  }, [categories, menuData]);

  // مزامنة التبويب مع التمرير
  useEffect(() => {
    if (!menuData || searchQuery) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isScrollingRef.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          const id = Number(visible[0].target.dataset.categoryId);
          if (id) setActiveTab(id);
        }
      },
      { rootMargin: '-150px 0px -55% 0px', threshold: [0.1, 0.35, 0.6] }
    );

    categories.forEach((cat) => {
      const el = categoryRefs.current[cat.id];
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [menuData, searchQuery, categories]);

  const scrollTabIntoView = useCallback((categoryId) => {
    const container = tabsRef.current;
    const btn = container?.querySelector(`[data-tab-id="${categoryId}"]`);
    btn?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }, []);

  useEffect(() => {
    if (activeTab) scrollTabIntoView(activeTab);
  }, [activeTab, scrollTabIntoView]);

  const handleTabClick = (categoryId) => {
    setActiveTab(categoryId);
    const element = categoryRefs.current[categoryId];
    if (element) {
      isScrollingRef.current = true;
      const offset = 168;
      const top = element.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
      setTimeout(() => {
        isScrollingRef.current = false;
      }, 700);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: restaurant?.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShareTip('تم نسخ رابط المنيو');
        setTimeout(() => setShareTip(''), 2500);
      }
    } catch {
      /* cancelled */
    }
  };

  const handleAddToCart = (item, e) => {
    e?.stopPropagation?.();
    addItem(item);
    setCartTip(true);
    setTimeout(() => setCartTip(false), 1600);
  };

  const hasWhatsApp = !!(restaurant?.whatsapp || restaurant?.phone);
  const whatsappLink = hasWhatsApp
    ? `https://wa.me/${(restaurant?.whatsapp || restaurant?.phone).replace(/\D/g, '')}`
    : null;
  const mapsLink = restaurant?.address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(restaurant.address)}`
    : null;

  const themeStyle = {
    '--accent': accent,
    '--accent-soft': `${accent}22`,
  };

  if (loading) {
    return (
      <div dir="rtl" lang="ar" className="font-ar relative min-h-screen text-slate-400">
        <MenuFoodIconsBackground accent={accent} />
        <div className="relative z-10 flex h-screen items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-10 w-10 animate-spin" style={{ color: accent }} />
            <p className="text-sm font-semibold animate-pulse">جاري تحميل المنيو...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !menuData) {
    return (
      <div dir="rtl" lang="ar" className="font-ar flex h-screen items-center justify-center bg-[#0f0d0a] p-6 text-center">
        <div className="max-w-md space-y-6">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-rose-500/20 bg-rose-500/10 text-rose-500">
            <AlertTriangle className="h-8 w-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-200">المنيو غير متاح</h2>
            <p className="text-sm leading-relaxed text-slate-500">{error}</p>
          </div>
          <a
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-6 py-3 text-sm font-bold text-slate-300 transition-colors hover:bg-slate-800"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للرئيسية
          </a>
        </div>
      </div>
    );
  }

  const coverUrl = getMediaUrl(restaurant.cover_url);
  const logoUrl = getMediaUrl(restaurant.logo_url);
  const hasContact = restaurant.phone || restaurant.whatsapp || restaurant.address || restaurant.hours;

  return (
    <div
      dir="rtl"
      lang="ar"
      className="font-ar relative min-h-screen pb-24 text-slate-200"
      style={themeStyle}
    >
      <MenuFoodIconsBackground accent={accent} categories={categories} />

      <div className="relative z-10">
      {/* غلاف المطعم */}
      <div className="relative h-52 sm:h-64 overflow-hidden">
        {coverUrl ? (
          <img src={coverUrl} alt="" className="h-full w-full object-cover" loading="eager" />
        ) : (
          <div
            className="h-full w-full"
            style={{
              background: `linear-gradient(135deg, ${accent}55 0%, #0f0d0a 70%, #1a1510 100%)`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f0d0a] via-[#0f0d0a]/50 to-transparent" />

        <div className="absolute bottom-0 left-0 right-0 max-w-2xl mx-auto px-4 pb-4 flex items-end justify-between gap-3">
          <div className="flex items-end gap-3 min-w-0">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={restaurant.name}
                className="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem] rounded-2xl border-2 border-white/10 object-cover shadow-lg shrink-0"
              />
            ) : (
              <div
                className="h-16 w-16 sm:h-[4.5rem] sm:w-[4.5rem] rounded-2xl flex items-center justify-center text-xl font-bold text-white shadow-lg shrink-0"
                style={{ background: `linear-gradient(135deg, ${accent}, ${accent}cc)` }}
              >
                {restaurant.name.charAt(0)}
              </div>
            )}
            <div className="min-w-0 pb-1">
              <h1 className="text-xl font-extrabold text-white truncate sm:text-2xl">{restaurant.name}</h1>
              {restaurant.description ? (
                <p className="text-xs sm:text-sm text-slate-300/90 mt-1 line-clamp-2 leading-relaxed max-w-md">
                  {restaurant.description}
                </p>
              ) : (
                <span className="text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                  المنيو الرقمي
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0 pb-1">
            <button
              type="button"
              onClick={handleShare}
              className="p-2.5 rounded-xl bg-black/40 text-white/90 hover:bg-black/60 transition-colors backdrop-blur-sm"
              aria-label="مشاركة المنيو"
            >
              <Share2 className="h-4 w-4" />
            </button>
            {hasContact && (
              <button
                type="button"
                onClick={() => setShowInfo(true)}
                className="p-2.5 rounded-xl bg-black/40 text-white/90 hover:bg-black/60 transition-colors backdrop-blur-sm"
                aria-label="معلومات المطعم"
              >
                <Info className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* شريط معلومات سريع */}
      {hasContact && (
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            {restaurant.hours && (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-slate-300">
                <Clock className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                {restaurant.hours}
              </span>
            )}
            {whatsappLink && (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366]/15 border border-[#25D366]/30 px-3 py-1.5 text-[11px] font-bold text-[#25D366] hover:bg-[#25D366]/25 transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                واتساب
              </a>
            )}
            {restaurant.address && mapsLink && (
              <a
                href={mapsLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10 transition-colors max-w-full"
              >
                <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                <span className="truncate">{restaurant.address}</span>
              </a>
            )}
            {restaurant.phone && (
              <a
                href={`tel:${restaurant.phone}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-1.5 text-[11px] font-semibold text-slate-300 hover:bg-white/10 transition-colors"
              >
                <Phone className="h-3.5 w-3.5 shrink-0" style={{ color: accent }} />
                <span dir="ltr">{restaurant.phone}</span>
              </a>
            )}
          </div>
        </div>
      )}

      {/* قسم الأصناف المميزة */}
      {featuredItems.length > 0 && !searchQuery && (
        <div className="max-w-2xl mx-auto px-4 pt-2 pb-4">
          <div className="flex items-center gap-2 mb-3">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ background: 'var(--accent-soft)', color: accent }}
            >
              <Star className="h-4 w-4 fill-current" />
            </span>
            <h2 className="text-base font-extrabold text-white">الأكثر طلباً</h2>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {featuredItems.map((item) => {
              const CatIcon = resolveCategoryIcon(item.categoryIcon, item.categoryName);
              return (
                <MenuItemCard
                  key={`featured-${item.id}`}
                  item={item}
                  viewMode="grid"
                  currency={currency}
                  accent={accent}
                  CatIcon={CatIcon}
                  onSelect={setSelectedItem}
                  onAddToCart={handleAddToCart}
                  layoutIdPrefix="featured"
                  className="w-[9.5rem] sm:w-44 shrink-0"
                />
              );
            })}
          </div>
        </div>
      )}

      {(shareTip || cartTip) && (
        <div className="fixed top-4 left-1/2 z-[60] -translate-x-1/2 rounded-full px-4 py-2 text-xs font-bold text-white shadow-lg bg-slate-800">
          {cartTip ? 'تمت الإضافة للسلة ✓' : shareTip}
        </div>
      )}

      {/* شريط البحث والتبويبات */}
      <div className="sticky top-0 z-40 border-b border-white/5 bg-[#0f0d0a]/95 backdrop-blur-md shadow-lg">
        <div className="max-w-2xl mx-auto px-4 py-3 space-y-3">
          <div className="relative">
            <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن طبق، مشروب، حلويات..."
              className="block w-full pr-9 pl-4 py-2.5 rounded-xl bg-white/5 border border-white/10 focus:outline-none focus:ring-2 text-sm text-slate-200 placeholder-slate-500 transition-all"
              style={{ '--tw-ring-color': `${accent}66` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {offerCount > 0 && (
                <button
                  type="button"
                  onClick={() => setOffersOnly((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                    offersOnly
                      ? 'text-white shadow-md'
                      : 'bg-white/5 text-slate-400 hover:text-slate-200 border border-white/10'
                  }`}
                  style={
                    offersOnly
                      ? { background: `linear-gradient(135deg, #e11d48, #be123c)`, boxShadow: '0 4px 14px rgba(225,29,72,0.25)' }
                      : undefined
                  }
                >
                  <Tag className="h-3.5 w-3.5" />
                  عروض ({offerCount})
                </button>
              )}
            </div>
            <div className="flex items-center rounded-xl bg-white/5 border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'grid' ? 'text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
                style={viewMode === 'grid' ? { background: accent } : undefined}
                aria-label="عرض شبكة"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === 'list' ? 'text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'
                }`}
                style={viewMode === 'list' ? { background: accent } : undefined}
                aria-label="عرض قائمة"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {searchQuery && (
            <p className="text-[11px] text-slate-500 font-semibold">
              نتائج البحث عن «{searchQuery}» — {filteredCategories.reduce((n, c) => n + c.items.length, 0)} صنف
            </p>
          )}
          {offersOnly && !searchQuery && (
            <p className="text-[11px] font-semibold text-rose-400/90 flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5" />
              عرض الأصناف المخفّضة فقط
            </p>
          )}
        </div>

        {!searchQuery && categories.length > 0 && (
          <div
            ref={tabsRef}
            className="max-w-2xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth"
          >
            {categories.map((cat) => {
              const isActive = activeTab === cat.id;
              const CatIcon = resolveCategoryIcon(cat.icon, cat.name);
              return (
                <button
                  key={cat.id}
                  type="button"
                  data-tab-id={cat.id}
                  onClick={() => handleTabClick(cat.id)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                    isActive ? 'text-white shadow-md' : 'bg-white/5 text-slate-400 hover:text-slate-200'
                  }`}
                  style={
                    isActive
                      ? { background: `linear-gradient(135deg, ${accent}, ${accent}dd)`, boxShadow: `0 4px 14px ${accent}33` }
                      : undefined
                  }
                >
                  <CatIcon className="h-3.5 w-3.5 shrink-0" />
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* شبكة الأصناف */}
      <div className="max-w-2xl mx-auto px-4 pt-6 space-y-10">
        {filteredCategories.length === 0 ? (
          <div className="py-20 text-center text-slate-500">
            <Search className="mx-auto mb-3 h-8 w-8 text-slate-700" />
            <p className="text-sm font-semibold">
              {offersOnly ? 'لا توجد عروض حالياً' : 'لا توجد أصناف تطابق بحثك'}
            </p>
          </div>
        ) : (
          filteredCategories.map((category) => {
            const CatIcon = resolveCategoryIcon(category.icon, category.name);
            return (
              <section
                key={category.id}
                data-category-id={category.id}
                ref={(el) => {
                  categoryRefs.current[category.id] = el;
                }}
                className="scroll-mt-44 space-y-4"
              >
                <div className="flex items-center gap-3 border-b border-white/10 pb-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                    style={{ background: 'var(--accent-soft)', color: accent }}
                  >
                    <CatIcon className="h-4 w-4" />
                  </span>
                  <h3 className="text-base font-extrabold text-white">{category.name}</h3>
                  <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                    {category.items.length}
                  </span>
                </div>

                <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3 sm:gap-4' : 'flex flex-col gap-3'}>
                  {category.items.map((item) => (
                    <MenuItemCard
                      key={item.id}
                      item={item}
                      viewMode={viewMode}
                      currency={currency}
                      accent={accent}
                      CatIcon={CatIcon}
                      onSelect={setSelectedItem}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      {/* مودال تفاصيل الصنف */}
      <AnimatePresence>
        {selectedItem && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setSelectedItem(null)}
            />
            <motion.div
              layoutId={`card-${selectedItem.id}`}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 40, opacity: 0 }}
              transition={{ type: 'spring', damping: 26, stiffness: 280 }}
              className="relative z-10 w-full max-w-md max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] border border-white/10 bg-[#1a1612] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="absolute top-4 left-4 z-20 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
                aria-label="إغلاق"
              >
                <X className="h-4 w-4" />
              </button>

              {getMediaUrl(selectedItem.image_url) ? (
                <img
                  src={getMediaUrl(selectedItem.image_url)}
                  alt={selectedItem.name}
                  className="w-full aspect-[4/3] object-cover"
                />
              ) : (
                <div
                  className="flex w-full aspect-[4/3] flex-col items-center justify-center"
                  style={{ background: `linear-gradient(135deg, ${accent}33, #1a1612)` }}
                >
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">صورة الطبق</span>
                </div>
              )}

              <div className="p-6 space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: accent }}>
                    تفاصيل الطبق
                  </span>
                  <h3 className="text-xl font-extrabold text-white mt-1">{selectedItem.name}</h3>
                </div>

                {selectedItem.description && (
                  <p className="text-sm text-slate-400 leading-relaxed">{selectedItem.description}</p>
                )}

                <div className="flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-xs font-bold text-slate-500">السعر</span>
                  <ItemPriceDisplay
                    item={selectedItem}
                    currency={currency}
                    size="lg"
                    accentColor={accent}
                  />
                </div>

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      handleAddToCart(selectedItem, e);
                      setSelectedItem(null);
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white"
                    style={{ background: accent }}
                  >
                    <ShoppingBag className="h-5 w-5" />
                    أضف إلى السلة
                  </button>
                  {itemCount > 0 && (
                    <p className="text-center text-[11px] text-slate-500">
                      لديك {itemCount} صنف في السلة — اضغط أيقونة السلة للإرسال
                      {hasWhatsApp ? ' عبر واتساب' : ''}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* معلومات المطعم */}
      <AnimatePresence>
        {showInfo && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              onClick={() => setShowInfo(false)}
            />
            <motion.div
              initial={{ y: 48 }}
              animate={{ y: 0 }}
              exit={{ y: 48 }}
              className="relative z-10 w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-white/10 bg-[#1a1612] p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-extrabold text-white">عن المطعم</h3>
                <button type="button" onClick={() => setShowInfo(false)} className="p-2 text-slate-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ul className="space-y-4 text-sm">
                {restaurant.hours && (
                  <li className="flex gap-3 text-slate-300">
                    <Clock className="h-5 w-5 shrink-0" style={{ color: accent }} />
                    <span>{restaurant.hours}</span>
                  </li>
                )}
                {restaurant.address && (
                  <li className="flex gap-3 text-slate-300">
                    <MapPin className="h-5 w-5 shrink-0" style={{ color: accent }} />
                    <span>{restaurant.address}</span>
                  </li>
                )}
                {restaurant.phone && (
                  <li>
                    <a href={`tel:${restaurant.phone}`} className="flex gap-3 text-slate-300 hover:text-white">
                      <Phone className="h-5 w-5 shrink-0" style={{ color: accent }} />
                      <span dir="ltr">{restaurant.phone}</span>
                    </a>
                  </li>
                )}
                {(restaurant.whatsapp || restaurant.phone) && (
                  <li>
                    <a
                      href={`https://wa.me/${(restaurant.whatsapp || restaurant.phone).replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex gap-3 font-bold hover:opacity-90"
                      style={{ color: '#25D366' }}
                    >
                      <MessageCircle className="h-5 w-5 shrink-0" />
                      تواصل عبر واتساب
                    </a>
                  </li>
                )}
              </ul>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      </div>

      <PublicCart
        lines={cartLines}
        itemCount={itemCount}
        setQuantity={setQuantity}
        removeItem={removeItem}
        clearCart={clearCart}
        restaurant={restaurant}
        currency={currency}
        accent={accent}
      />

      {whatsappLink && (
        <a
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#25D366] text-white shadow-lg transition-transform active:scale-95 hover:bg-[#20bd5a]"
          aria-label="تواصل عبر واتساب"
        >
          <MessageCircle className="h-7 w-7" />
        </a>
      )}

      <footer className="fixed bottom-0 left-0 right-0 z-20 border-t border-white/5 bg-[#0f0d0a]/90 py-2 text-center backdrop-blur-sm pointer-events-none">
        <span className="text-[9px] font-bold tracking-widest text-slate-600 uppercase">مدعوم من MenuGen</span>
      </footer>
    </div>
  );
};

export default PublicMenu;
