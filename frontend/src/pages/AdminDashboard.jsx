import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { getMediaUrl } from '../utils/media';
import { 
  Users, 
  DollarSign, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  ShieldAlert, 
  Search, 
  RefreshCw, 
  Trash2, 
  Check, 
  Calendar,
  AlertCircle,
  Link,
  ChevronRight,
  Database,
  QrCode,
  Upload,
  Save,
  Loader2
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [merchants, setMerchants] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('merchants'); // 'merchants' or 'shamcash'
  
  // Modals / Dialogs states
  const [showConfirmDelete, setShowConfirmDelete] = useState(null); // User ID
  const [showConfirmActivate, setShowConfirmActivate] = useState(null); // User ID
  const [showExtendTrial, setShowExtendTrial] = useState(null); // User ID
  const [extendDays, setExtendDays] = useState(7);

  const [paymentSettings, setPaymentSettings] = useState({
    amount: 30.00,
    shamcash_account_id: '',
    payment_barcode_url: ''
  });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [selectedBarcode, setSelectedBarcode] = useState(null);
  const [barcodePreview, setBarcodePreview] = useState(null);
  const barcodeInputRef = useRef(null);

  const [notification, setNotification] = useState({ type: '', message: '' });

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 4000);
  };

  const fetchPaymentSettings = async () => {
    try {
      const res = await api.get('/admin/settings/payment');
      if (res.data && res.data.success) {
        setPaymentSettings(res.data.data);
      }
    } catch (err) {
      console.error("Failed to load payment settings:", err);
      showNotification('error', 'فشل تحميل إعدادات الدفع.');
    }
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const statsRes = await api.get('/admin/stats');
      if (statsRes.data && statsRes.data.success) {
        setStats(statsRes.data.data);
      }

      const usersRes = await api.get('/admin/users');
      if (usersRes.data && usersRes.data.success) {
        setMerchants(usersRes.data.data);
      }

      if (activeTab === 'shamcash') {
        const txRes = await api.get('/admin/shamcash-transactions');
        if (txRes.data && txRes.data.success) {
          setTransactions(txRes.data.data);
        }
      } else if (activeTab === 'payment_settings') {
        await fetchPaymentSettings();
      }
    } catch (err) {
      console.error("Failed to load admin data:", err);
      showNotification('error', 'فشل تحميل بيانات المسؤول. تأكد من صلاحيات حسابك.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const handleManualActivate = async (userId) => {
    setActionLoading(true);
    try {
      const response = await api.put(`/admin/users/${userId}/subscription`, {
        action: 'activate'
      });
      if (response.data && response.data.success) {
        showNotification('success', 'تم تفعيل حساب التاجر يدوياً بنجاح.');
        setShowConfirmActivate(null);
        loadData();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'فشل التفعيل اليدوي.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleExtendTrial = async (userId) => {
    setActionLoading(true);
    try {
      const response = await api.put(`/admin/users/${userId}/subscription`, {
        action: 'extend_trial',
        days: extendDays
      });
      if (response.data && response.data.success) {
        showNotification('success', `تم تمديد الفترة التجريبية بمقدار ${extendDays} أيام.`);
        setShowExtendTrial(null);
        loadData();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'فشل تمديد الفترة تجريبية.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    setActionLoading(true);
    try {
      const response = await api.delete(`/admin/users/${userId}`);
      if (response.data && response.data.success) {
        showNotification('success', 'تم حذف حساب التاجر وجميع بيانات مطعمه نهائياً.');
        setShowConfirmDelete(null);
        loadData();
      }
    } catch (err) {
      showNotification('error', err.response?.data?.message || 'فشل حذف الحساب.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePaymentSettingsSubmit = async (e) => {
    e.preventDefault();
    setSettingsLoading(true);
    const formData = new FormData();
    formData.append('amount', paymentSettings.amount);
    formData.append('shamcash_account_id', paymentSettings.shamcash_account_id);
    if (selectedBarcode) {
      formData.append('barcode', selectedBarcode);
    }

    try {
      const res = await api.put('/admin/settings/payment', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data && res.data.success) {
        showNotification('success', 'تم حفظ إعدادات الدفع والباركود بنجاح!');
        setPaymentSettings(res.data.data);
        setSelectedBarcode(null);
        setBarcodePreview(null);
      }
    } catch (err) {
      console.error("Failed to save payment settings:", err);
      showNotification('error', err.response?.data?.message || 'فشل حفظ إعدادات الدفع.');
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleBarcodeFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
      if (!allowed.includes(file.type)) {
        showNotification('error', 'صيغة غير مدعومة. استخدم PNG أو JPG أو WEBP.');
        return;
      }
      setSelectedBarcode(file);
      const reader = new FileReader();
      reader.onloadend = () => setBarcodePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const filteredMerchants = merchants.filter(m => {
    const q = searchQuery.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.restaurant && m.restaurant.name.toLowerCase().includes(q)) ||
      (m.restaurant && m.restaurant.slug.toLowerCase().includes(q))
    );
  });

  if (loading && !stats) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent"></div>
          <p className="text-sm animate-pulse">جاري تحميل لوحة التحكم للمسؤول...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 dir-rtl text-right" style={{ direction: 'rtl' }}>
      
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-primary-400 font-bold text-xs uppercase tracking-wider">
            <ShieldAlert className="h-4 w-4" />
            <span>لوحة تحكم المسؤول الفائق (Super Admin)</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mt-1">إدارة منصة MenuGen</h1>
          <p className="text-slate-400 text-sm mt-1">تحليل الإيرادات، إدارة حسابات التجار، ومراقبة بوابات الدفع.</p>
        </div>

        <button 
          onClick={loadData}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-800 hover:border-slate-700 bg-slate-900/60 hover:bg-slate-850 text-xs font-bold text-slate-300 hover:text-white transition-all shrink-0 self-start md:self-center"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>تحديث البيانات</span>
        </button>
      </div>

      {/* Notifications */}
      {notification.message && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 text-xs font-semibold ${
          notification.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
            : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
        }`}>
          {notification.type === 'success' ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
          <p>{notification.message}</p>
        </div>
      )}

      {/* Stats Widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Total Revenue */}
        <div className="glass rounded-2xl p-5 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-medium">إجمالي الإيرادات</p>
            <p className="text-2xl font-extrabold text-white">${stats?.revenue?.toFixed(2) || '0.00'}</p>
            <p className="text-[10px] text-emerald-400">إيرادات تفعيل الاشتراكات</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <DollarSign className="h-6 w-6" />
          </div>
        </div>

        {/* Total merchants */}
        <div className="glass rounded-2xl p-5 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-medium">إجمالي التجار</p>
            <p className="text-2xl font-extrabold text-white">{stats?.total_merchants || 0}</p>
            <p className="text-[10px] text-blue-400">مطاعم مسجلة على المنصة</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Users className="h-6 w-6" />
          </div>
        </div>

        {/* Active subscriptions */}
        <div className="glass rounded-2xl p-5 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs text-slate-500 font-medium">الاشتراكات الفعالة</p>
            <p className="text-2xl font-extrabold text-emerald-400">{stats?.subscriptions?.active || 0}</p>
            <p className="text-[10px] text-slate-500">حسابات تم دفع اشتراكها</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>

        {/* Subscriptions breakdown */}
        <div className="glass rounded-2xl p-5 border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md flex items-center justify-between">
          <div className="space-y-1.5 w-full">
            <p className="text-xs text-slate-550 font-medium">توزيع الاشتراكات غير المدفوعة</p>
            <div className="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-400">
              <span className="bg-blue-500/10 px-2 py-0.5 rounded text-blue-400">تجريبي: {stats?.subscriptions?.trial || 0}</span>
              <span className="bg-amber-500/10 px-2 py-0.5 rounded text-amber-400">سماح: {stats?.subscriptions?.grace || 0}</span>
              <span className="bg-rose-500/10 px-2 py-0.5 rounded text-rose-400">منتهي: {stats?.subscriptions?.expired || 0}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Tabs Layout */}
      <div className="flex border-b border-slate-850">
        <button
          onClick={() => setActiveTab('merchants')}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-all ${
            activeTab === 'merchants' 
              ? 'border-primary-500 text-primary-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          إدارة حسابات التجار ({merchants.length})
        </button>
        <button
          onClick={() => setActiveTab('shamcash')}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'shamcash' 
              ? 'border-primary-500 text-primary-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Database className="h-4 w-4" />
          <span>سجل حوالات ShamCash المباشر</span>
        </button>
        <button
          onClick={() => setActiveTab('payment_settings')}
          className={`px-6 py-3 font-bold text-sm border-b-2 transition-all flex items-center gap-1.5 ${
            activeTab === 'payment_settings' 
              ? 'border-primary-500 text-primary-400' 
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <QrCode className="h-4 w-4" />
          <span>إعدادات الدفع والباركود</span>
        </button>
      </div>

      {activeTab === 'merchants' && (
        <div className="space-y-4">
          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="relative w-full sm:max-w-md">
              <span className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full pr-10 pl-4 py-2.5 rounded-xl bg-[#0e142a]/30 border border-slate-800/80 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:border-primary-500 text-slate-200 text-xs placeholder-slate-600 transition-all text-right"
                placeholder="البحث باسم التاجر، البريد، أو اسم المطعم..."
              />
            </div>
            <p className="text-xs text-slate-500 shrink-0">يظهر {filteredMerchants.length} من أصل {merchants.length} تاجر مسجل</p>
          </div>

          {/* Merchants Table Card */}
          <div className="glass rounded-2xl border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right text-slate-300">
                <thead className="text-xs uppercase bg-[#090d1a] text-slate-400 border-b border-slate-850 font-bold">
                  <tr>
                    <th scope="col" className="px-6 py-4">التاجر / البريد</th>
                    <th scope="col" className="px-6 py-4">المطعم / الرابط</th>
                    <th scope="col" className="px-6 py-4 text-center">تاريخ التسجيل</th>
                    <th scope="col" className="px-6 py-4 text-center">حالة الاشتراك</th>
                    <th scope="col" className="px-6 py-4 text-center">المرجع</th>
                    <th scope="col" className="px-6 py-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {filteredMerchants.length > 0 ? (
                    filteredMerchants.map((m) => {
                      const sub = m.subscription;
                      const hasSub = !!sub;
                      const isExpired = sub?.status === 'expired';
                      const isGrace = sub?.status === 'grace';
                      const isTrial = sub?.status === 'trial';
                      const isActive = sub?.status === 'active';

                      return (
                        <tr key={m.id} className="hover:bg-[#131930]/20 transition-colors">
                          {/* Merchant detail */}
                          <td className="px-6 py-4">
                            <p className="font-bold text-slate-200">{m.name}</p>
                            <p className="text-xs text-slate-500 font-mono mt-0.5">{m.email}</p>
                          </td>
                          {/* Restaurant detail */}
                          <td className="px-6 py-4">
                            {m.restaurant ? (
                              <>
                                <p className="font-semibold text-slate-300">{m.restaurant.name}</p>
                                <a 
                                  href={`/menu/${m.restaurant.slug}`} 
                                  target="_blank" 
                                  rel="noreferrer"
                                  className="text-[10px] text-primary-400 hover:underline flex items-center gap-1 mt-1 w-fit"
                                >
                                  <span>/{m.restaurant.slug}</span>
                                </a>
                              </>
                            ) : (
                              <span className="text-xs text-slate-600">بلا ملف مطعم</span>
                            )}
                          </td>
                          {/* Registration date */}
                          <td className="px-6 py-4 text-center text-xs text-slate-400">
                            {new Date(m.created_at).toLocaleDateString('ar-EG')}
                          </td>
                          {/* Subscription status */}
                          <td className="px-6 py-4 text-center">
                            {hasSub ? (
                              <div className="flex flex-col items-center gap-1">
                                {isActive && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                    مفعل (سنوي)
                                  </span>
                                )}
                                {isTrial && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
                                    فترة تجريبية
                                  </span>
                                )}
                                {isGrace && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                                    فترة سماح
                                  </span>
                                )}
                                {isExpired && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-450">
                                    منتهي وموقف
                                  </span>
                                )}
                                
                                {isActive && sub.expires_at && (
                                  <span className="text-[9px] text-slate-500 font-semibold">
                                    ينتهي: {new Date(sub.expires_at).toLocaleDateString('ar-EG')}
                                  </span>
                                )}
                                {sub.remaining_seconds && sub.remaining_seconds > 0 && !isActive && (
                                  <span className="text-[9px] text-slate-500 font-semibold">
                                    متبقي: {Math.ceil(sub.remaining_seconds / 86400)} يوم
                                  </span>
                                )}
                              </div>
                            ) : (
                              <span className="text-xs text-slate-600">بلا اشتراك</span>
                            )}
                          </td>
                          {/* Transaction reference */}
                          <td className="px-6 py-4 text-center text-xs text-slate-400 font-mono">
                            {sub?.payment_ref || <span className="text-slate-650">-</span>}
                          </td>
                          {/* Actions */}
                          <td className="px-6 py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              {!isActive && (
                                <button
                                  onClick={() => setShowConfirmActivate(m)}
                                  className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/30 text-emerald-400 transition-colors"
                                  title="تفعيل يدوي للمشترك"
                                >
                                  <Check className="h-3.5 w-3.5" />
                                </button>
                              )}
                              <button
                                onClick={() => {
                                  setShowExtendTrial(m);
                                  setExtendDays(7);
                                }}
                                className="p-1.5 rounded-lg bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-500/30 text-blue-400 transition-colors"
                                title="تمديد الفترة التجريبية"
                              >
                                <Calendar className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => setShowConfirmDelete(m)}
                                className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 hover:border-rose-500/30 text-rose-450 transition-colors"
                                title="حذف حساب التاجر نهائياً"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                        لا يوجد تجار يطابقون معايير البحث.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'shamcash' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">سجل العمليات الواردة لـ ShamCash API</h3>
            <p className="text-xs text-slate-500">يعرض آخر المعاملات الواردة لحسابك للمطابقة وكشف أخطاء الإرسال</p>
          </div>

          <div className="glass rounded-2xl border border-slate-800/80 bg-[#0e142a]/40 backdrop-blur-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-right text-slate-300">
                <thead className="text-xs uppercase bg-[#090d1a] text-slate-400 border-b border-slate-850 font-bold">
                  <tr>
                    <th scope="col" className="px-6 py-4">رقم العملية (Transaction ID)</th>
                    <th scope="col" className="px-6 py-4 text-center">المبلغ المستلم</th>
                    <th scope="col" className="px-6 py-4 text-center">نوع المعاملة</th>
                    <th scope="col" className="px-6 py-4 text-center">الاتجاه</th>
                    <th scope="col" className="px-6 py-4 text-center">تاريخ وتوقيت العملية</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850">
                  {transactions.length > 0 ? (
                    transactions.map((tx, idx) => {
                      const tx_id = tx.id || tx.transaction_id || tx.ref || 'N/A';
                      const tx_amount = tx.amount || 0;
                      const tx_type = tx.type || 'N/A';
                      const occurred_at = tx.occurred_at || '';
                      
                      // Highlight subscription amount ($30) incoming transactions
                      const isIncoming = tx_type.toLowerCase() in ['credit', 'deposit', 'incoming', 'receive'] || tx.direction === 'in';
                      const isSubAmount = parseFloat(tx_amount) === 30.00;

                      return (
                        <tr key={idx} className={`hover:bg-[#131930]/10 transition-colors ${
                          isIncoming && isSubAmount ? 'bg-emerald-500/5' : ''
                        }`}>
                          <td className="px-6 py-4 font-mono font-bold text-slate-200">
                            {tx_id}
                          </td>
                          <td className={`px-6 py-4 text-center font-bold ${
                            isSubAmount ? 'text-primary-400 text-base' : 'text-slate-350'
                          }`}>
                            {tx_amount} USD
                          </td>
                          <td className="px-6 py-4 text-center text-xs text-slate-450 font-semibold uppercase">
                            {tx_type}
                          </td>
                          <td className="px-6 py-4 text-center text-xs">
                            {isIncoming ? (
                              <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold">داخلة (Credit)</span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-450">خارجة (Debit)</span>
                            )}
                          </td>
                          <td className="px-6 py-4 text-center text-xs text-slate-400 font-mono">
                            {occurred_at ? new Date(occurred_at).toLocaleString('ar-EG') : '-'}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-slate-500">
                        لا توجد حوالات مسجلة حالياً أو حدث خطأ أثناء الاتصال بالـ API.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'payment_settings' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">إعدادات الدفع وتفعيل الاشتراكات</h3>
              <p className="text-xs text-slate-500 mt-1">تعديل حساب الاستلام، قيمة تفعيل الباقة، ورفع باركود الدفع المباشر للتجار</p>
            </div>
          </div>

          <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80 max-w-3xl">
            <form onSubmit={handlePaymentSettingsSubmit} className="space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Text fields container */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2">رقم حساب ShamCash المستلم</label>
                    <input
                      type="text"
                      value={paymentSettings.shamcash_account_id}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, shamcash_account_id: e.target.value })}
                      className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm font-mono tracking-wider"
                      placeholder="مثال: SHAM12345"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-400 mb-2">قيمة الاشتراك المطلوبة (USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={paymentSettings.amount}
                      onChange={(e) => setPaymentSettings({ ...paymentSettings, amount: parseFloat(e.target.value) || '' })}
                      className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm font-mono"
                      placeholder="30.00"
                      required
                    />
                  </div>
                </div>

                {/* Barcode Upload container */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-400 mb-2">صورة باركود الدفع (QR Code)</label>
                  
                  <div 
                    onClick={() => barcodeInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-800 hover:border-slate-700 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer min-h-[180px] bg-[#080c16]/30 hover:bg-[#080c16]/50 transition-all"
                  >
                    <input
                      ref={barcodeInputRef}
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleBarcodeFileChange}
                    />

                    {barcodePreview || paymentSettings.payment_barcode_url ? (
                      <div className="relative group">
                        <img 
                          src={barcodePreview || getMediaUrl(paymentSettings.payment_barcode_url)} 
                          alt="باركود الدفع" 
                          className="h-36 w-36 object-contain rounded-xl border border-slate-800 bg-white p-2"
                        />
                        <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                          <Upload className="h-6 w-6 text-white" />
                        </div>
                      </div>
                    ) : (
                      <div className="text-center space-y-2 text-slate-500">
                        <Upload className="h-8 w-8 mx-auto" />
                        <p className="text-xs">اضغط أو اسحب لرفع صورة الباركود</p>
                        <p className="text-[10px] text-slate-605">PNG, JPG, WEBP (حد أقصى 16MB)</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>

              {/* Submit button */}
              <div className="border-t border-slate-850 pt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={settingsLoading}
                  className="px-6 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-xs shadow-lg shadow-primary-500/10 hover:shadow-primary-500/20 active:scale-[0.98] transition-all flex items-center gap-2 disabled:opacity-50 disabled:scale-100"
                >
                  {settingsLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      <span>حفظ الإعدادات</span>
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CONFIRM MANUAL ACTIVATION MODAL */}
      {showConfirmActivate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-slate-850 bg-[#0e142a] p-6 space-y-6 text-right">
            <div>
              <h3 className="text-lg font-bold text-white">تفعيل الحساب يدوياً</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                هل أنت متأكد من رغبتك في تفعيل حساب التاجر **{showConfirmActivate.name}** يدوياً؟ سيتم تفعيل حسابه مدى الحياة وتخطي التحقق من بوابة ShamCash.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmActivate(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-850 text-xs font-bold text-slate-350"
                disabled={actionLoading}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => handleManualActivate(showConfirmActivate.id)}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-500/15"
                disabled={actionLoading}
              >
                {actionLoading ? 'جاري التفعيل...' : 'تأكيد التفعيل'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXTEND TRIAL MODAL */}
      {showExtendTrial && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-slate-850 bg-[#0e142a] p-6 space-y-6 text-right">
            <div>
              <h3 className="text-lg font-bold text-white">تمديد الفترة التجريبية</h3>
              <p className="text-xs text-slate-400 mt-1">
                تعديل وتمديد الأيام التجريبية لحساب **{showExtendTrial.name}**.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-450 uppercase tracking-wider">عدد الأيام الإضافية للـ Trial</label>
              <input
                type="number"
                value={extendDays}
                onChange={(e) => setExtendDays(parseInt(e.target.value) || 1)}
                className="block w-full px-4 py-2.5 rounded-xl bg-[#080c16] border border-slate-800 text-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                min="1"
                max="90"
                disabled={actionLoading}
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowExtendTrial(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-850 text-xs font-bold text-slate-350"
                disabled={actionLoading}
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={() => handleExtendTrial(showExtendTrial.id)}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-md shadow-blue-500/15"
                disabled={actionLoading}
              >
                {actionLoading ? 'جاري التمديد...' : 'حفظ وتعديل'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {showConfirmDelete && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass max-w-md w-full rounded-2xl border border-slate-850 bg-[#0e142a] p-6 space-y-6 text-right">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-base">
                <Trash2 className="h-5 w-5" />
                <span>حذف حساب بشكل نهائي!</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                هل أنت متأكد تماماً من رغبتك في حذف حساب التاجر **{showConfirmDelete.name}** ومطعمه بالكامل؟
              </p>
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-450 text-[10px] leading-relaxed">
                ⚠️ تحذير: هذا الإجراء سيقوم بحذف المنيو، والصور، والأقسام، والأصناف، وكل معلومات الحساب نهائياً من قاعدة البيانات والسيرفر ولا يمكن التراجع عنه.
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowConfirmDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-800 hover:bg-slate-850 text-xs font-bold text-slate-350"
                disabled={actionLoading}
              >
                إلغاء الحذف
              </button>
              <button
                type="button"
                onClick={() => handleDeleteUser(showConfirmDelete.id)}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-500/15"
                disabled={actionLoading}
              >
                {actionLoading ? 'جاري الحذف...' : 'تأكيد حذف الحساب نهائياً'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
