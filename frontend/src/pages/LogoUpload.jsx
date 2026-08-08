import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { getMediaUrl } from '../utils/media';
import {
  Upload,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  Save,
  Loader2,
  ExternalLink,
  Palette,
} from 'lucide-react';

const LogoUpload = () => {
  const { restaurant, updateRestaurantProfile } = useAuth();

  const [restaurantName, setRestaurantName] = useState(restaurant?.name || '');
  const [phone, setPhone] = useState(restaurant?.phone || '');
  const [whatsapp, setWhatsapp] = useState(restaurant?.whatsapp || '');
  const [address, setAddress] = useState(restaurant?.address || '');
  const [hours, setHours] = useState(restaurant?.hours || '');
  const [description, setDescription] = useState(restaurant?.description || '');
  const [accentColor, setAccentColor] = useState(restaurant?.accent_color || '#d97706');

  const [selectedLogo, setSelectedLogo] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [selectedCover, setSelectedCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const [settingsLoading, setSettingsLoading] = useState(false);
  const [logoLoading, setLogoLoading] = useState(false);
  const [coverLoading, setCoverLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const logoInputRef = useRef(null);
  const coverInputRef = useRef(null);

  const previewMenuUrl = restaurant?.slug
    ? `${window.location.origin}/menu/${restaurant.slug}`
    : null;

  const validateImage = (file) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setMessage({ text: 'صيغة غير مدعومة. استخدم PNG أو JPG أو WEBP.', type: 'error' });
      return false;
    }
    return true;
  };

  const handleLogoFile = (file) => {
    if (!validateImage(file)) return;
    setSelectedLogo(file);
    const reader = new FileReader();
    reader.onloadend = () => setLogoPreview(reader.result);
    reader.readAsDataURL(file);
    setMessage({ text: '', type: '' });
  };

  const handleCoverFile = (file) => {
    if (!validateImage(file)) return;
    setSelectedCover(file);
    const reader = new FileReader();
    reader.onloadend = () => setCoverPreview(reader.result);
    reader.readAsDataURL(file);
    setMessage({ text: '', type: '' });
  };

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    if (!restaurantName.trim()) {
      setMessage({ text: 'اسم المطعم مطلوب.', type: 'error' });
      return;
    }

    setSettingsLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const res = await api.put('/restaurant/profile', {
        name: restaurantName.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        address: address.trim(),
        hours: hours.trim(),
        description: description.trim(),
        accent_color: accentColor,
      });
      if (res.data.success) {
        updateRestaurantProfile(res.data.data);
        setMessage({ text: 'تم حفظ إعدادات المطعم بنجاح!', type: 'success' });
      }
    } catch (error) {
      setMessage({
        text: error.response?.data?.message || 'فشل تحديث الإعدادات.',
        type: 'error',
      });
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleLogoUpload = async () => {
    if (!selectedLogo) return;
    setLogoLoading(true);
    const formData = new FormData();
    formData.append('logo', selectedLogo);
    try {
      const res = await api.post('/restaurant/logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        updateRestaurantProfile(res.data.data);
        setSelectedLogo(null);
        setMessage({ text: 'تم رفع الشعار بنجاح!', type: 'success' });
      }
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'فشل رفع الشعار.', type: 'error' });
    } finally {
      setLogoLoading(false);
    }
  };

  const handleCoverUpload = async () => {
    if (!selectedCover) return;
    setCoverLoading(true);
    const formData = new FormData();
    formData.append('cover', selectedCover);
    try {
      const res = await api.post('/restaurant/cover', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        updateRestaurantProfile(res.data.data);
        setSelectedCover(null);
        setMessage({ text: 'تم رفع صورة الغلاف بنجاح!', type: 'success' });
      }
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'فشل رفع الغلاف.', type: 'error' });
    } finally {
      setCoverLoading(false);
    }
  };

  const currentLogo = logoPreview || getMediaUrl(restaurant?.logo_url);
  const currentCover = coverPreview || getMediaUrl(restaurant?.cover_url);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">هوية المطعم</h1>
          <p className="text-slate-400 text-sm mt-1">
            الاسم، الغلاف، الشعار، وألوان المنيو الذي يراه الزبائن
          </p>
        </div>
        {previewMenuUrl && (
          <a
            href={previewMenuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-700 text-slate-200 text-sm font-bold hover:bg-slate-800/50 transition-colors shrink-0"
          >
            <ExternalLink className="h-4 w-4" />
            معاينة المنيو
          </a>
        )}
      </div>

      {message.text && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-rose-500/10 border-rose-500/20 text-rose-300'
          }`}
        >
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          <p className="text-sm font-semibold">{message.text}</p>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* إعدادات عامة */}
        <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80 space-y-5">
          <h3 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <Save className="h-4 w-4 text-primary-400" />
            بيانات المطعم
          </h3>

          <form onSubmit={handleSettingsSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">اسم المطعم</label>
              <input
                type="text"
                value={restaurantName}
                onChange={(e) => setRestaurantName(e.target.value)}
                className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">الهاتف</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+966501234567"
                  className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 text-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-2">واتساب</label>
                <input
                  type="tel"
                  dir="ltr"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+966501234567"
                  className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 text-slate-200 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">وصف المطعم (يظهر في المنيو)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="مثال: مطعم عائلي يقدّم أطباقاً شامية أصيلة منذ 1995..."
                rows={3}
                maxLength={300}
                className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/50 text-slate-200 text-sm resize-none"
              />
              <p className="text-[10px] text-slate-600 mt-1">{description.length}/300</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">العنوان</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="الرياض، حي ..."
                className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2">ساعات العمل</label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                placeholder="يومياً 10 ص — 12 م"
                className="block w-full px-4 py-3 rounded-xl bg-[#080c16]/80 border border-slate-800 text-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-400 mb-2 flex items-center gap-1">
                <Palette className="h-3.5 w-3.5" />
                لون المنيو
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="h-11 w-14 rounded-lg border border-slate-700 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  dir="ltr"
                  value={accentColor}
                  onChange={(e) => setAccentColor(e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-[#080c16]/80 border border-slate-800 text-slate-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={settingsLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 text-white font-bold text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {settingsLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'حفظ الإعدادات'}
            </button>
          </form>
        </div>

        {/* صور */}
        <div className="space-y-6">
          {/* غلاف */}
          <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80">
            <h3 className="text-base font-bold text-slate-200 mb-4">صورة الغلاف (بانر المنيو)</h3>
            <div
              onClick={() => coverInputRef.current?.click()}
              className="relative h-36 rounded-xl overflow-hidden border border-dashed border-slate-700 cursor-pointer hover:border-slate-600 transition-colors mb-4"
            >
              {currentCover ? (
                <img src={currentCover} alt="غلاف" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-slate-500 text-sm">اضغط لرفع غلاف</div>
              )}
              <input
                ref={coverInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleCoverFile(e.target.files[0])}
              />
            </div>
            {selectedCover && (
              <button
                type="button"
                onClick={handleCoverUpload}
                disabled={coverLoading}
                className="w-full py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-50"
                style={{ background: accentColor }}
              >
                {coverLoading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'رفع الغلاف'}
              </button>
            )}
          </div>

          {/* شعار */}
          <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80">
            <h3 className="text-base font-bold text-slate-200 mb-4 flex items-center gap-2">
              <ImageIcon className="h-4 w-4 text-primary-400" />
              شعار المطعم
            </h3>
            <div
              onDragEnter={(e) => { e.preventDefault(); setDragActive(true); }}
              onDragLeave={(e) => { e.preventDefault(); setDragActive(false); }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files?.[0]) handleLogoFile(e.dataTransfer.files[0]);
              }}
              onClick={() => logoInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-6 flex flex-col items-center cursor-pointer transition-all ${
                dragActive ? 'border-primary-500 bg-primary-500/5' : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <input
                ref={logoInputRef}
                type="file"
                className="hidden"
                accept="image/*"
                onChange={(e) => e.target.files?.[0] && handleLogoFile(e.target.files[0])}
              />
              {currentLogo ? (
                <img src={currentLogo} alt="شعار" className="h-24 w-24 rounded-2xl object-cover border border-slate-700" />
              ) : (
                <>
                  <Upload className="h-8 w-8 text-slate-500 mb-2" />
                  <p className="text-sm text-slate-400">اسحب الشعار أو اضغط للاختيار</p>
                </>
              )}
            </div>
            {selectedLogo && (
              <button
                type="button"
                onClick={handleLogoUpload}
                disabled={logoLoading}
                className="mt-4 w-full py-2.5 rounded-xl bg-primary-600 text-white text-sm font-bold disabled:opacity-50"
              >
                {logoLoading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : 'رفع الشعار'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LogoUpload;
