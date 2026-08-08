import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Menu, 
  Image, 
  QrCode, 
  LogOut, 
  ChevronRight, 
  Coffee,
  ExternalLink,
  CreditCard,
  AlertTriangle,
  Shield
} from 'lucide-react';
import { getMediaUrl } from '../utils/media';
import NetworkAccessBanner from './NetworkAccessBanner';

const DashboardLayout = ({ children }) => {
  const { restaurant, user, subscription, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const menuItems = [
    {
      name: 'بناء المنيو',
      path: '/dashboard',
      icon: Coffee,
      description: 'الفئات والأصناف'
    },
    {
      name: 'هوية المطعم',
      path: '/dashboard/logo',
      icon: Image,
      description: 'الشعار والغلاف والإعدادات'
    },
    {
      name: 'رمز QR',
      path: '/dashboard/qrcode',
      icon: QrCode,
      description: 'تحميل وطباعة'
    },
    {
      name: 'الاشتراك والدفع',
      path: '/dashboard/subscription',
      icon: CreditCard,
      description: 'إدارة وتفعيل الحساب'
    }
  ];

  if (user?.is_admin) {
    menuItems.push({
      name: 'لوحة المسؤول (Admin)',
      path: '/dashboard/admin',
      icon: Shield,
      description: 'إدارة التجار والمنصة'
    });
  }

  const previewMenuUrl = restaurant?.slug ? `/menu/${restaurant.slug}` : null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-[#070a13] font-sans text-slate-100 overflow-x-hidden">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-72 bg-[#0c1020] border-r border-slate-800/60 shrink-0">
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-850 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-primary-500 to-sky-400 flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Coffee className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
              MenuGen
            </h1>
            <p className="text-[10px] text-primary-400 font-semibold uppercase tracking-wider">
              Control Panel
            </p>
          </div>
        </div>

        {/* Restaurant Name Preview */}
        <div className="px-6 py-4 border-b border-slate-800/40 bg-[#0e142a]/30">
          <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Active Restaurant</p>
          <p className="text-sm font-semibold truncate text-slate-200 mt-0.5">
            {restaurant?.name || 'Unnamed Restaurant'}
          </p>
          {subscription && (
            <div className="mt-2 flex">
              {subscription.status === 'active' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  حساب مفعل
                </span>
              )}
              {subscription.status === 'trial' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
                  فترة تجريبية
                </span>
              )}
              {subscription.status === 'grace' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  فترة سماح للدفع
                </span>
              )}
              {subscription.status === 'expired' && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  الاشتراك منتهي
                </span>
              )}
            </div>
          )}
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`group flex items-center gap-4 px-4 py-3.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-primary-600 to-primary-500 text-white shadow-md shadow-primary-500/10'
                    : 'text-slate-400 hover:bg-[#131930] hover:text-slate-100'
                }`}
              >
                <Icon className={`h-5 w-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary-400 transition-colors'}`} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{item.name}</p>
                  <p className={`text-[10px] truncate ${isActive ? 'text-sky-100/70' : 'text-slate-500'}`}>
                    {item.description}
                  </p>
                </div>
                <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isActive ? 'translate-x-0.5' : 'opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5'}`} />
              </Link>
            );
          })}
        </nav>

        {/* Log Out button at bottom */}
        <div className="p-4 border-t border-slate-800/60">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors font-semibold text-sm"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 border-b border-slate-800/60 bg-[#0c1020]/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:bg-[#131930] hover:text-slate-200 transition-colors"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h2 className="text-sm md:text-base font-bold text-slate-200 truncate">
              {restaurant?.name || 'MenuGen Dashboard'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            {previewMenuUrl && (
              <a
                href={previewMenuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 hover:bg-slate-800/50 transition-colors"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                معاينة المنيو
              </a>
            )}
            {restaurant?.logo_url ? (
              <img
                src={getMediaUrl(restaurant.logo_url)}
                alt="Restaurant Logo"
                className="h-8 w-8 rounded-full border border-slate-700 object-cover"
              />
            ) : (
              <div className="h-8 w-8 rounded-full bg-[#1b2344] border border-slate-700 flex items-center justify-center text-xs font-bold text-primary-400">
                {restaurant?.name?.charAt(0).toUpperCase() || 'R'}
              </div>
            )}
            <span className="hidden sm:inline text-xs font-semibold text-slate-300">
              Admin Portal
            </span>
          </div>
        </header>

        {/* Mobile Navigation Drawer Overlay */}
        {mobileOpen && (
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <div
              className="w-72 h-full bg-[#0c1020] border-r border-slate-800 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Brand Header */}
              <div className="p-6 border-b border-slate-800 flex items-center gap-3">
                <Coffee className="h-6 w-6 text-primary-500" />
                <h1 className="text-lg font-bold">MenuGen</h1>
              </div>

              {/* Navigation */}
              <nav className="flex-1 px-4 py-6 space-y-1">
                {menuItems.map((item) => {
                  const isActive = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.name}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-4 px-4 py-3.5 rounded-xl transition-colors ${
                        isActive
                          ? 'bg-primary-600 text-white'
                          : 'text-slate-400 hover:bg-[#131930] hover:text-slate-100'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{item.name}</p>
                      </div>
                    </Link>
                  );
                })}
              </nav>

              {/* Log Out */}
              <div className="p-4 border-t border-slate-850">
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 transition-colors font-semibold text-sm"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Content Children Wrapper */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          <NetworkAccessBanner />
          {subscription && (subscription.status === 'trial' || subscription.status === 'grace') && location.pathname !== '/dashboard/subscription' && (
            <div className={`mb-6 p-4 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
              subscription.status === 'grace' 
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' 
                : 'bg-blue-500/10 border-blue-500/20 text-blue-300'
            }`} style={{ direction: 'rtl' }}>
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-500" />
                <div className="text-right">
                  <p className="text-sm font-bold">
                    {subscription.status === 'grace' 
                      ? 'أنت حالياً في فترة السماح للدفع!' 
                      : 'أنت حالياً في الفترة التجريبية المجانية!'}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {subscription.status === 'grace' 
                      ? 'يرجى إتمام تفعيل الحساب ($30) لتجنب الإيقاف التلقائي وحذف البيانات.' 
                      : 'بإمكانك تفعيل حسابك لمدة سنة الآن عبر بوابة ShamCash.'}
                  </p>
                </div>
              </div>
              <Link 
                to="/dashboard/subscription" 
                className="px-4 py-2 rounded-lg bg-primary-600 hover:bg-primary-500 text-white font-bold text-xs shadow-md shadow-primary-500/15 shrink-0 transition-all active:scale-[0.98]"
              >
                تفعيل الحساب الآن
              </Link>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
