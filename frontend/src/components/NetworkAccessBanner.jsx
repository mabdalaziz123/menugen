import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { Smartphone, Copy, AlertTriangle } from 'lucide-react';
import { isLocalDevHost } from '../utils/apiBase';

const NetworkAccessBanner = () => {
  const { restaurant } = useAuth();

  const links = useMemo(() => {
    const origin = window.location.origin;
    const slug = restaurant?.slug;
    return {
      dashboard: origin,
      menu: slug ? `${origin}/menu/${slug}` : null,
    };
  }, [restaurant?.slug]);

  const copy = (text) => {
    navigator.clipboard.writeText(text);
  };

  if (!import.meta.env.DEV) return null;

  return (
    <div className="mb-6 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <Smartphone className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-2 min-w-0">
          <p className="text-sm font-bold text-amber-200">الوصول من الهاتف (نفس شبكة الواي فاي)</p>
          {isLocalDevHost() ? (
            <p className="text-xs text-amber-200/80 leading-relaxed">
              لا تستخدم <code className="text-amber-100">localhost</code> على الهاتف. في نافذة{' '}
              <code className="text-amber-100">npm run dev</code> انسخ سطر <strong>Network</strong> (مثل{' '}
              <code className="text-amber-100">http://10.x.x.x:5173</code>) وافتحه من متصفح الجوال.
            </p>
          ) : (
            <p className="text-xs text-amber-200/80 leading-relaxed">
              افتح الرابط أدناه من هاتفك. المنفذ <strong>5173</strong> فقط (واجهة التطبيق)، وليس 5000.
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <code className="text-[11px] bg-black/30 px-2 py-1 rounded-lg text-amber-100 break-all">
              {links.dashboard}
            </code>
            <button
              type="button"
              onClick={() => copy(links.dashboard)}
              className="p-1.5 rounded-lg bg-black/30 text-amber-300 hover:text-white"
              title="نسخ"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
          </div>
          {links.menu && (
            <div className="pt-1 space-y-1">
              <p className="text-[10px] font-bold text-amber-300/90 uppercase">رابط المنيو للزبائن</p>
              <div className="flex flex-wrap items-center gap-2">
                <code className="text-[11px] bg-black/30 px-2 py-1 rounded-lg text-emerald-200 break-all">
                  {links.menu}
                </code>
                <button
                  type="button"
                  onClick={() => copy(links.menu)}
                  className="p-1.5 rounded-lg bg-black/30 text-emerald-300 hover:text-white"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
          <p className="text-[10px] text-amber-200/60 flex items-center gap-1.5 pt-1">
            <AlertTriangle className="h-3 w-3 shrink-0" />
            إذا لم يفتح: اسمح لـ Node.js في جدار حماية Windows (شبكة خاصة).
          </p>
        </div>
      </div>
    </div>
  );
};

export default NetworkAccessBanner;
