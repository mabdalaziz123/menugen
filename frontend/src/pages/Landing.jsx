import React, { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import {
  Coffee,
  QrCode,
  Smartphone,
  Palette,
  ShoppingBag,
  Percent,
  Layers,
  ArrowLeft,
  Check,
  Menu,
  X,
  UtensilsCrossed,
  Wine,
  ChefHat,
  Zap,
} from 'lucide-react';

const HERO_IMAGE = '/images/hero-table-qr.png';
const MENU_SALAD =
  'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80&auto=format&fit=crop';
const MENU_PIZZA =
  'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=200&q=80&auto=format&fit=crop';

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55, ease: 'easeOut' },
};

const features = [
  {
    icon: Layers,
    color: 'bg-brand-purple/10 text-brand-purple',
    title: 'بناء المنيو بسهولة',
    desc: 'أضف الفئات والأصناف، رتّبها بالسحب والإفلات، وفعّل أو أخفِ أي صنف بلمسة.',
  },
  {
    icon: QrCode,
    color: 'bg-brand-orange/10 text-brand-orange',
    title: 'رمز QR للطاولات',
    desc: 'ولّد رمزاً للمسح واطبعه على الطاولات — الزبون يفتح المنيو فوراً بدون تطبيق.',
  },
  {
    icon: Palette,
    color: 'bg-emerald-500/10 text-emerald-600',
    title: 'هوية مطعمك',
    desc: 'شعار، صورة غلاف، لون مميز، عملة محلية، واتساب — منيو يعكس علامتك.',
  },
  {
    icon: Smartphone,
    color: 'bg-sky-500/10 text-sky-600',
    title: 'منيو جوال للزبائن',
    desc: 'واجهة عربية سريعة: بحث، فئات، صور، وخصومات واضحة على كل صنف.',
  },
  {
    icon: ShoppingBag,
    color: 'bg-rose-500/10 text-rose-600',
    title: 'سلة وطلب واتساب',
    desc: 'الزبون يجمع طلبه في السلة ويرسله جاهزاً على واتساب المطعم بنقرة واحدة.',
  },
  {
    icon: Percent,
    color: 'bg-amber-500/10 text-amber-600',
    title: 'خصومات ذكية',
    desc: 'نسبة أو مبلغ ثابت — السعر الأصلي يبقى والخصم يظهر للزبون تلقائياً.',
  },
];

const benefits = [
  {
    title: 'بدون تطبيق للزبون',
    desc: 'مسح QR أو فتح الرابط — المنيو يظهر فوراً في المتصفح.',
  },
  {
    title: 'تحديثات فورية',
    desc: 'غيّر الأسعار أو أضف صنفاً جديداً — يظهر للزبائن مباشرة.',
  },
  {
    title: 'طلبات عبر واتساب',
    desc: 'الزبون يبني طلبه في السلة ويرسله جاهزاً لرقم مطعمك.',
  },
];

const steps = [
  { n: '١', title: 'أنشئ حساب مطعمك', desc: 'تسجيل مجاني في دقائق' },
  { n: '٢', title: 'ابنِ المنيو', desc: 'صور، أسعار، فئات، وأيقونات' },
  { n: '٣', title: 'شارك رابط أو QR', desc: 'على الطاولات أو السوشيال' },
  { n: '٤', title: 'استقبل الطلبات', desc: 'عبر واتساب من السلة' },
];

const trustItems = [
  { icon: UtensilsCrossed, label: 'مطاعم' },
  { icon: Coffee, label: 'مقاهي' },
  { icon: ChefHat, label: 'فود ترك' },
  { icon: Wine, label: 'حلويات' },
];

const Landing = () => {
  const { isAuthenticated, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div dir="rtl" lang="ar" className="font-ar min-h-screen bg-brand-surface text-brand-ink overflow-x-hidden">
      {/* شريط علوي */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : 'shadow-sm'
        }`}
      >
        <div className="bg-white/85 backdrop-blur-md border-b border-slate-200/60">
          <div className="max-w-6xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-brand-orange to-brand-orange-dark flex items-center justify-center shadow-md shadow-brand-orange/25">
                <Coffee className="h-5 w-5 text-white" />
              </div>
              <span className="text-lg font-extrabold text-brand-orange">MenuGen</span>
            </Link>

            <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-brand-muted">
              <a href="#features" className="hover:text-brand-orange transition-colors">
                الميزات
              </a>
              <a href="#how" className="hover:text-brand-orange transition-colors">
                كيف يعمل
              </a>
              <Link to="/login" className="hover:text-brand-orange transition-colors">
                دخول
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-brand-orange text-white font-bold hover:bg-brand-orange-dark hover:shadow-lg hover:shadow-brand-orange/20 transition-all active:scale-[0.98]"
              >
                ابدأ مجاناً
              </Link>
            </nav>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-brand-ink hover:bg-slate-100 transition-colors"
              aria-label="القائمة"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {menuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="md:hidden border-t border-slate-200/60 bg-white px-4 py-4 flex flex-col gap-3"
            >
              <a href="#features" onClick={() => setMenuOpen(false)} className="py-2 font-semibold text-brand-muted">
                الميزات
              </a>
              <a href="#how" onClick={() => setMenuOpen(false)} className="py-2 font-semibold text-brand-muted">
                كيف يعمل
              </a>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="py-2 font-semibold text-brand-muted">
                دخول
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="mt-1 py-3 rounded-xl bg-brand-orange text-white font-bold text-center"
              >
                ابدأ مجاناً
              </Link>
            </motion.nav>
          )}
        </div>
      </header>

      <main className="pt-16 sm:pt-20">
        {/* Hero */}
        <section className="relative bg-brand-surface-subtle overflow-hidden">
          <div className="absolute top-0 left-0 w-72 h-72 bg-brand-orange/5 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-purple/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-4 py-16 sm:py-24 lg:py-28">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-orange/10 border border-brand-orange/20 px-3 py-1 text-xs font-bold text-brand-orange mb-6">
                  <Zap className="h-3.5 w-3.5" />
                  منصة المنيو الرقمي للمطاعم
                </span>

                <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold text-brand-ink leading-[1.12] tracking-tight">
                  حوّل قائمة مطعمك إلى{' '}
                  <span className="text-brand-orange">تجربة رقمية</span> يحبها زبائنك
                </h1>

                <p className="mt-6 text-base sm:text-lg text-brand-muted leading-relaxed max-w-xl">
                  MenuGen يساعدك تبني منيو احترافي، تطبعه كـ QR على الطاولات، وتستقبل الطلبات عبر واتساب —
                  بدون تطبيق للزبون وبدون تعقيد لك.
                </p>

                <div className="mt-10 flex flex-col sm:flex-row gap-3">
                  <Link
                    to="/register"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-brand-orange text-white font-bold text-base shadow-lg shadow-brand-orange/25 hover:bg-brand-orange-dark hover:-translate-y-0.5 transition-all"
                  >
                    أنشئ منيو مطعمك
                    <ArrowLeft className="h-4 w-4" />
                  </Link>
                  <a
                    href="#preview"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border-2 border-brand-orange text-brand-orange font-bold text-base hover:bg-brand-orange/5 transition-colors"
                  >
                    شاهد المعاينة
                  </a>
                </div>

                <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-brand-muted">
                  {['بدون بطاقة ائتمان', 'جاهز خلال دقائق', 'عربي بالكامل'].map((t) => (
                    <li key={t} className="flex items-center gap-1.5">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-orange/15">
                        <Check className="h-3 w-3 text-brand-orange" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="relative"
              >
                <div className="absolute -inset-3 rounded-3xl bg-brand-orange/10 blur-2xl" />
                <div className="relative rounded-2xl overflow-hidden shadow-2xl shadow-brand-ink/10 border border-slate-200/80 group">
                  <img
                    src={HERO_IMAGE}
                    alt="طاولة مطعم عليها حامل باركود QR لعرض المنيو الرقمي"
                    className="w-full aspect-[4/3] object-cover object-center group-hover:scale-[1.02] transition-transform duration-700"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* شريط الثقة */}
        <section className="bg-white py-10 border-y border-slate-100">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <p className="text-xs font-bold text-brand-muted uppercase tracking-widest mb-6">
              مثالي لكل أنواع المطاعم والمقاهي
            </p>
            <div className="flex flex-wrap justify-center items-center gap-10 sm:gap-16">
              {trustItems.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 text-brand-muted/70 hover:text-brand-orange transition-colors"
                >
                  <Icon className="h-7 w-7" />
                  <span className="font-bold text-lg">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* الميزات */}
        <section id="features" className="py-20 sm:py-28">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div {...fadeUp} className="text-center max-w-2xl mx-auto mb-14">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-ink">كل ما يحتاجه مطعمك</h2>
              <p className="mt-4 text-brand-muted leading-relaxed text-lg">
                من لوحة تحكم واحدة تدير المنيو، الهوية البصرية، والطلبات.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={f.title}
                    {...fadeUp}
                    transition={{ delay: i * 0.05 }}
                    className="bg-white p-8 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                  >
                    <div className={`h-14 w-14 rounded-xl ${f.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                      <Icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-lg font-bold text-brand-ink mb-2">{f.title}</h3>
                    <p className="text-sm text-brand-muted leading-relaxed">{f.desc}</p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* معاينة + فوائد */}
        <section id="preview" className="bg-brand-surface-subtle py-20 sm:py-28 overflow-hidden">
          <div className="max-w-6xl mx-auto px-4 grid lg:grid-cols-2 gap-14 items-center">
            <motion.div {...fadeUp} className="space-y-6 order-2 lg:order-1">
              <span className="text-brand-orange font-bold text-sm uppercase tracking-widest">
                لماذا MenuGen؟
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-ink">
                منيو يبدو احترافياً من أول مسحة
              </h2>
              <p className="text-brand-muted text-lg leading-relaxed">
                زبونك يرى صوراً واضحة، أسعاراً محدثة، وسلة طلب سهلة — وأنت تدير كل شيء من مكان واحد.
              </p>
              <div className="space-y-5 pt-2">
                {benefits.map((b) => (
                  <div key={b.title} className="flex items-start gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-orange/15">
                      <Check className="h-4 w-4 text-brand-orange" />
                    </span>
                    <div>
                      <h4 className="font-bold text-brand-ink">{b.title}</h4>
                      <p className="text-sm text-brand-muted mt-0.5">{b.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              {...fadeUp}
              transition={{ delay: 0.1 }}
              className="relative order-1 lg:order-2"
            >
              <div className="absolute -inset-4 bg-brand-orange/10 rounded-3xl blur-2xl" />
              <div className="relative bg-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-100">
                <div className="mx-auto max-w-[280px] border-[10px] border-brand-dark rounded-[2.5rem] overflow-hidden shadow-2xl">
                  <div className="bg-white h-[420px] overflow-y-auto no-scrollbar">
                    <div className="h-24 bg-gradient-to-br from-brand-orange/30 to-brand-orange/5 relative">
                      <div className="absolute bottom-3 right-4 flex items-end gap-2">
                        <div className="h-12 w-12 rounded-xl bg-brand-orange flex items-center justify-center text-white font-bold border-2 border-white">
                          م
                        </div>
                        <div>
                          <p className="font-bold text-sm text-brand-ink">مطعمك</p>
                          <p className="text-[10px] text-brand-orange font-bold">المنيو الرقمي</p>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 space-y-4">
                      <div className="flex gap-2">
                        {['مقبلات', 'أطباق', 'حلويات'].map((c, i) => (
                          <span
                            key={c}
                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold ${
                              i === 0 ? 'bg-brand-orange text-white' : 'bg-slate-100 text-brand-muted'
                            }`}
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                      <div className="rounded-xl overflow-hidden">
                        <img src={MENU_SALAD} alt="سلطة" className="w-full aspect-video object-cover" />
                        <div className="p-3 flex justify-between items-center">
                          <div>
                            <p className="font-bold text-sm">سلطة موسمية</p>
                            <p className="text-brand-orange font-bold text-sm mt-0.5">٤٥ ل.س.ج</p>
                          </div>
                          <button type="button" className="bg-brand-orange text-white text-xs px-3 py-1.5 rounded-lg font-bold">
                            إضافة
                          </button>
                        </div>
                      </div>
                      <div className="flex gap-3 pt-1">
                        <img src={MENU_PIZZA} alt="بيتزا" className="w-16 h-16 rounded-lg object-cover shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">بيتزا حرفية</p>
                          <p className="text-[10px] text-brand-muted">عجينة متخمرة</p>
                          <p className="text-brand-orange font-bold text-xs mt-1">٦٢ ل.س.ج</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* كيف يعمل */}
        <section id="how" className="py-20 sm:py-28">
          <div className="max-w-6xl mx-auto px-4">
            <motion.div {...fadeUp} className="text-center mb-14">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-ink">كيف يعمل؟</h2>
              <p className="mt-4 text-brand-muted text-lg">أربع خطوات من التسجيل إلى أول طلب</p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {steps.map((s, i) => (
                <motion.div
                  key={s.title}
                  {...fadeUp}
                  transition={{ delay: i * 0.07 }}
                  className="relative text-center p-7 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange text-white font-extrabold text-sm mb-4">
                    {s.n}
                  </span>
                  <h3 className="font-bold text-brand-ink mb-1">{s.title}</h3>
                  <p className="text-sm text-brand-muted">{s.desc}</p>
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-1/2 -left-3 w-6 h-0.5 bg-brand-orange/30" />
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-20 sm:py-28 px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              {...fadeUp}
              className="relative rounded-3xl bg-brand-dark text-white p-10 sm:p-14 text-center overflow-hidden"
            >
              <div className="absolute -right-16 -top-16 w-56 h-56 bg-brand-orange/15 rounded-full blur-3xl" />
              <div className="absolute -left-16 -bottom-16 w-56 h-56 bg-brand-purple/15 rounded-full blur-3xl" />
              <div className="relative z-10">
                <h2 className="text-2xl sm:text-4xl font-extrabold mb-4">جاهز لتجربة منيو أذكى؟</h2>
                <p className="text-white/75 mb-8 max-w-md mx-auto text-lg">
                  سجّل مطعمك الآن وابدأ ببناء منيوك الرقمي خلال دقائق.
                </p>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-10 py-4 rounded-xl bg-brand-orange text-white font-bold text-lg shadow-xl shadow-brand-orange/30 hover:bg-brand-orange-dark transition-all hover:-translate-y-0.5"
                >
                  إنشاء حساب مجاني
                  <ArrowLeft className="h-5 w-5" />
                </Link>
                <p className="mt-4 text-sm text-white/50">لا يلزم بطاقة ائتمان</p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      <footer className="bg-white border-t border-slate-100 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Coffee className="h-5 w-5 text-brand-orange" />
            <span className="font-extrabold text-brand-orange">MenuGen</span>
          </div>
          <p className="text-xs text-brand-muted">
            © {new Date().getFullYear()} MenuGen — منصة المنيو الرقمي
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
