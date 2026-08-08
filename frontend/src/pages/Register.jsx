import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Coffee, Mail, Lock, User, AlertCircle, ArrowLeft, Store } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [restaurantName, setRestaurantName] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email || !password || !restaurantName) {
      setError('يرجى تعبئة جميع الحقول.');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('يجب أن تكون كلمة المرور 6 أحرف على الأقل.');
      setLoading(false);
      return;
    }

    const res = await register(name, email, password, restaurantName);
    if (res.success) {
      navigate('/dashboard');
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  return (
    <div dir="rtl" lang="ar" className="font-ar min-h-screen flex items-center justify-center bg-[#070a13] px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-sky-500/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-8">
          <Link to="/" className="mb-4 text-xs font-bold text-slate-500 hover:text-amber-400 transition-colors">
            ← العودة للرئيسية
          </Link>
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-primary-600 to-sky-400 flex items-center justify-center shadow-lg shadow-primary-500/20 mb-3">
            <Coffee className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            ابدأ الآن
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            أنشئ منيو مطعمك الرقمي في دقائق
          </p>
        </div>

        <div className="glass rounded-2xl p-8 shadow-xl border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-450 text-xs flex items-center gap-3">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
              <p className="font-semibold leading-normal">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">
                اسمك
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm placeholder-slate-600 transition-all"
                  placeholder="أحمد محمد"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm placeholder-slate-600 transition-all"
                  placeholder="ahmad@restaurant.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">
                اسم المطعم
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <Store className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={restaurantName}
                  onChange={(e) => setRestaurantName(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm placeholder-slate-600 transition-all"
                  placeholder="مطعم الأصالة"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">
                كلمة المرور
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pr-11 pl-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-sm placeholder-slate-600 transition-all"
                  placeholder="٦ أحرف على الأقل"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-sm shadow-lg shadow-primary-500/10 hover:shadow-primary-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>إنشاء حساب</span>
                  <ArrowLeft className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-850 text-center">
            <p className="text-xs text-slate-450 font-medium">
              لديك حساب بالفعل؟{' '}
              <Link
                to="/login"
                className="text-primary-400 hover:text-primary-350 font-bold hover:underline transition-colors"
              >
                تسجيل الدخول
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
