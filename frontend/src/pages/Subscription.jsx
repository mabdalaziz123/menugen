import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getMediaUrl } from '../utils/media';
import { 
  CreditCard, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  HelpCircle, 
  Copy, 
  QrCode, 
  AlertCircle,
  ExternalLink
} from 'lucide-react';

const Subscription = () => {
  const { subscription, refreshSubscription } = useAuth();
  
  const [loading, setLoading] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [transactionRef, setTransactionRef] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [copied, setCopied] = useState(false);

  // Poll subscription status on load
  const fetchStatus = async () => {
    setStatusLoading(true);
    await refreshSubscription();
    setStatusLoading(false);
  };

  const fetchPaymentInfo = async () => {
    try {
      const res = await api.get('/subscription/payment-info');
      if (res.data && res.data.success) {
        setPaymentInfo(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load payment info:", err);
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchPaymentInfo();
  }, []);

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!transactionRef.trim()) {
      setError('الرجاء إدخال رقم التحويل أولاً.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await api.post('/subscription/verify', {
        transaction_ref: transactionRef.trim()
      });

      if (response.data && response.data.success) {
        setSuccess('تم تفعيل حسابك بنجاح! شكراً لاشتراكك.');
        setTransactionRef('');
        // Refresh session
        await refreshSubscription();
      } else {
        setError(response.data?.message || 'فشل التحقق من الدفع.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'فشل التحقق من الدفع. يرجى التأكد من رقم المعاملة والمبلغ.');
    } finally {
      setLoading(false);
    }
  };

  if (statusLoading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-sm animate-pulse">جاري تحميل تفاصيل الاشتراك...</p>
        </div>
      </div>
    );
  }

  const isTrial = subscription?.status === 'trial';
  const isGrace = subscription?.status === 'grace';
  const isActive = subscription?.status === 'active';
  const isExpired = subscription?.status === 'expired';

  // Calculate days remaining
  const remainingSeconds = subscription?.remaining_seconds || 0;
  const remainingDays = Math.ceil(remainingSeconds / (24 * 3600));

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 dir-rtl text-right" style={{ direction: 'rtl' }}>
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">إدارة الاشتراك والمدفوعات</h1>
          <p className="text-slate-400 text-sm mt-1">تتبع حالة اشتراكك وقم بتفعيل حسابك عبر بوابة ShamCash</p>
        </div>
        
        {/* Status Badge */}
        <div className="flex items-center gap-2">
          {isActive && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-sm">
              <CheckCircle className="h-4 w-4" />
              <span>حساب مفعل</span>
            </div>
          )}
          {isTrial && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold text-sm">
              <Clock className="h-4 w-4" />
              <span>فترة تجريبية مجانية ({remainingDays} أيام متبقية)</span>
            </div>
          )}
          {isGrace && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 font-bold text-sm animate-pulse">
              <AlertTriangle className="h-4 w-4" />
              <span>فترة سماح متبقية لإتمام الدفع ({remainingDays} أيام متبقية)</span>
            </div>
          )}
          {isExpired && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-450 font-bold text-sm">
              <AlertCircle className="h-4 w-4" />
              <span>الاشتراك متوقف</span>
            </div>
          )}
        </div>
      </div>

      {/* Warning/Trial Banners */}
      {!isActive && (
        <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-4 ${
          isExpired 
            ? 'bg-rose-500/10 border-rose-500/20 text-rose-200' 
            : isGrace 
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-250'
              : 'bg-blue-500/10 border-blue-500/20 text-blue-200'
        }`}>
          <div className="p-2 rounded-lg bg-black/30 shrink-0 self-start sm:self-center">
            {isExpired ? (
              <AlertCircle className="h-6 w-6 text-rose-400" />
            ) : isGrace ? (
              <AlertTriangle className="h-6 w-6 text-amber-400" />
            ) : (
              <Clock className="h-6 w-6 text-blue-400" />
            )}
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm">
              {isExpired && 'تنبيه: حسابك متوقف مؤقتاً'}
              {isGrace && 'تنبيه: يرجى إتمام عملية الدفع قريباً'}
              {isTrial && 'أنت حالياً في الفترة التجريبية المجانية'}
            </h4>
            <p className="text-xs text-slate-350 mt-1 leading-relaxed">
              {isExpired && 'لقد انتهت فترة الـ 3 أيام التجريبية بالإضافة إلى الـ 7 أيام المهلة. يرجى تحويل مبلغ التفعيل فوراً لتجنب الحذف النهائي التلقائي للمعلومات والحساب.'}
              {isGrace && `متبقي لديك ${remainingDays} أيام لإتمام عملية الدفع. البيانات والمنيو الخاص بك لن يتم حذفها خلال هذه الفترة، ولكن سيتم إيقاف المنيو والحساب نهائياً بعد انتهاء المهلة.`}
              {isTrial && `لديك ${remainingDays} أيام متبقية لتجربة النظام بحرية كاملة. يمكنك الدفع في أي وقت لتفعيل اشتراكك الدائم.`}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left/Middle: Payment details and verification */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Card: Plan Details */}
          <div className="glass rounded-2xl p-6 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary-400" />
              <span>تفاصيل باقة الاشتراك</span>
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-[#090d1a] border border-slate-850">
                <p className="text-xs text-slate-500">اسم الباقة</p>
                <p className="text-base font-bold text-slate-200 mt-1">سنوي (Premium)</p>
              </div>
              <div className="p-4 rounded-xl bg-[#090d1a] border border-slate-850">
                <p className="text-xs text-slate-500">قيمة الاشتراك</p>
                <p className="text-base font-bold text-primary-400 mt-1">
                  {paymentInfo?.amount ? `${paymentInfo.amount.toFixed(2)} USD / سنة` : '30.00 USD / سنة'}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#090d1a] border border-slate-850 col-span-2 sm:col-span-1">
                <p className="text-xs text-slate-500">تاريخ انتهاء الصلاحية</p>
                <p className="text-sm font-semibold text-slate-350 mt-1.5">
                  {isActive && subscription?.expires_at 
                    ? new Date(subscription.expires_at).toLocaleDateString('ar-EG') 
                    : 'مؤقت بانتظار الدفع'}
                </p>
              </div>
            </div>
          </div>

          {/* Payment & Verification block */}
          {!isActive && (
            <div className="glass rounded-2xl p-6 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md space-y-6">
              
              {/* Payment Instructions */}
              <div>
                <h3 className="text-lg font-bold text-white mb-2">خطوات الدفع والتفعيل</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  الرجاء فتح تطبيق ShamCash الخاص بك، والقيام بتحويل قيمة الاشتراك إلى المعرف أدناه، ثم أدخل رقم التحويل الفريد للعملية في نموذج التحقق أسفله لتفعيل حسابك فورياً.
                </p>
              </div>

              {/* ShamCash Receiver Account Details */}
              <div className="p-4 rounded-xl bg-[#080c16]/80 border border-slate-850 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <span className="text-xs text-slate-550">رقم حساب ShamCash المستلم:</span>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-base font-mono font-bold text-primary-400 tracking-wider">
                        {paymentInfo?.shamcash_account_id || 'تحميل...'}
                      </code>
                      <button 
                        onClick={() => handleCopy(paymentInfo?.shamcash_account_id)}
                        className="p-1.5 rounded-lg bg-slate-850 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
                        title="نسخ رقم الحساب"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      {copied && <span className="text-[10px] text-emerald-400 font-bold">تم النسخ ✓</span>}
                    </div>
                  </div>

                  <div className="text-sm font-bold text-slate-300">
                    المبلغ المطلوب: <span className="text-lg font-extrabold text-primary-400">{paymentInfo?.amount || '30.00'} USD</span>
                  </div>
                </div>
              </div>

              {/* Form Input for verification */}
              <form onSubmit={handleVerify} className="space-y-4 pt-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    رقم معاملة التحويل (Transaction ID / Reference)
                  </label>
                  <input
                    type="text"
                    value={transactionRef}
                    onChange={(e) => setTransactionRef(e.target.value)}
                    className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 font-mono text-sm placeholder-slate-650 transition-all text-center tracking-widest"
                    placeholder="أدخل رقم المعاملة هنا (مثال: TXN98765432)"
                    disabled={loading}
                    required
                  />
                  <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                    * احرص على نقل الرقم بدقة كما يظهر في إيصال التحويل في تطبيق ShamCash لضمان نجاح التحقق التلقائي.
                  </p>
                </div>

                {error && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-450 text-xs flex items-center gap-2.5">
                    <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
                    <p className="font-semibold leading-normal">{error}</p>
                  </div>
                )}

                {success && (
                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2.5">
                    <CheckCircle className="h-5 w-5 shrink-0 text-emerald-400" />
                    <p className="font-semibold leading-normal">{success}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-sm shadow-lg shadow-primary-500/10 hover:shadow-primary-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:scale-100"
                >
                  {loading ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                  ) : (
                    <>
                      <span>تحقق وتفعيل الحساب</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}

          {isActive && (
            <div className="glass rounded-2xl p-8 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md text-center space-y-4">
              <div className="h-16 w-16 mx-auto rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <CheckCircle className="h-8 w-8" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">اشتراكك فعّال الآن!</h3>
                <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto leading-relaxed">
                  حسابك مفعل لمدة سنة. يمكنك تعديل وإدارة منيو مطعمك وتوليد باركودات QR code بلا أي قيود. ينتهي اشتراكك في {subscription?.expires_at ? new Date(subscription.expires_at).toLocaleDateString('ar-EG') : 'N/A'}. شكراً لثقتك بـ MenuGen.
                </p>
              </div>
              <div className="pt-2">
                <p className="text-xs text-slate-500">مرجع عملية التفعيل: <code className="text-slate-350 font-mono text-xs">{subscription?.payment_ref || 'N/A'}</code></p>
              </div>
            </div>
          )}
        </div>

        {/* Right side: QR Code / Barcode visualization and helper */}
        <div className="space-y-6">
          
          {/* Card: Pay by QR */}
          <div className="glass rounded-2xl p-6 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md text-center space-y-4">
            <h4 className="text-sm font-bold text-slate-300">امسح للدفع السريع</h4>
            
            {/* Visual QR Code (Uploaded by Admin or Fallback) */}
            <div className="mx-auto w-48 h-48 bg-white p-3 rounded-2xl shadow-inner relative flex items-center justify-center">
              {/* Outer fancy frame */}
              <div className="absolute inset-0 border-2 border-dashed border-primary-500/30 rounded-2xl pointer-events-none"></div>
              
              {paymentInfo?.payment_barcode_url ? (
                <img 
                  src={getMediaUrl(paymentInfo.payment_barcode_url)} 
                  alt="باركود الدفع" 
                  className="w-full h-full object-contain rounded-xl"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-450 gap-2">
                  <QrCode className="h-12 w-12 text-slate-400" />
                  <p className="text-[10px] font-bold text-slate-500 leading-normal">بانتظار رفع الباركود من الإدارة</p>
                </div>
              )}
            </div>
            
            <p className="text-xs text-slate-400 leading-relaxed px-2">
              امسح الباركود باستخدام كاميرا هاتف تطبيق ShamCash أو امسح الصورة بعد حفظها.
            </p>
            
            {!isActive && (
              <div className="pt-2">
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-wider bg-amber-500/10 px-2.5 py-1 rounded-full">
                  بوابة دفع ShamCash الرسمية
                </span>
              </div>
            )}
          </div>

          {/* Help & Support Info */}
          <div className="glass rounded-2xl p-6 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <HelpCircle className="h-4.5 w-4.5 text-primary-400" />
              <span>هل تواجه مشكلة؟</span>
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              إذا واجهتك أي صعوبة في الدفع أو التحقق التلقائي من رقم العملية، يرجى التواصل مع فريق الدعم الفني مباشرة وسنقوم بتفعيل حسابك يدوياً بعد التأكد من الحوالة.
            </p>
            <div className="pt-2">
              <a 
                href="https://t.me/your_support_channel" 
                target="_blank" 
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-850 text-xs font-bold text-slate-300 hover:text-white transition-all"
              >
                <span>مراسلة الدعم الفني</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Subscription;
