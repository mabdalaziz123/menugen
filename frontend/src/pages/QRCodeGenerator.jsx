import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { QrCode, Download, Printer, Loader2, Sparkles, RefreshCw, AlertCircle } from 'lucide-react';

const QRCodeGenerator = () => {
  const { restaurant } = useAuth();
  const [qrBlobUrl, setQrBlobUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchQRCode = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch the QR code image stream as a binary blob (injects Authorization header via interceptor)
      const res = await api.get('/restaurant/qrcode', {
        params: { origin: window.location.origin },
        responseType: 'blob',
      });
      
      const blobUrl = URL.createObjectURL(res.data);
      setQrBlobUrl(blobUrl);
    } catch (err) {
      setError('Failed to fetch the authenticated QR code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQRCode();
    
    // Cleanup blob url on unmount
    return () => {
      if (qrBlobUrl) {
        URL.revokeObjectURL(qrBlobUrl);
      }
    };
  }, []);

  const handleDownload = () => {
    if (!qrBlobUrl) return;
    const link = document.createElement('a');
    link.href = qrBlobUrl;
    link.download = `${restaurant?.slug || 'restaurant'}-qrcode.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
      <html>
        <head>
          <title>Print QR Table Card - ${restaurant?.name || 'MenuGen'}</title>
          <style>
            body {
              font-family: 'Outfit', 'Inter', sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background-color: #f8fafc;
            }
            .card {
              border: 3px solid #0f172a;
              border-radius: 24px;
              padding: 40px;
              text-align: center;
              background: white;
              box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
              width: 340px;
            }
            h1 {
              font-size: 26px;
              margin-bottom: 5px;
              color: #0f172a;
              font-weight: 800;
            }
            p.sub {
              font-size: 14px;
              color: #64748b;
              margin-top: 0;
              margin-bottom: 30px;
              font-weight: 500;
            }
            .qr-wrapper {
              background: #f1f5f9;
              padding: 20px;
              border-radius: 18px;
              display: inline-block;
              margin-bottom: 25px;
            }
            img {
              width: 220px;
              height: 220px;
              display: block;
            }
            .footer-tag {
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 1.5px;
              color: #0ea5e9;
              font-weight: 700;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <h1>${restaurant?.name || 'Our Digital Menu'}</h1>
            <p class="sub">Scan QR Code to browse our selection</p>
            <div class="qr-wrapper">
              <img src="${qrBlobUrl}" alt="QR Code" />
            </div>
            <div class="footer-tag">Powered by MenuGen</div>
          </div>
          <script>
            window.onload = function() {
              window.print();
              // window.close();
            }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white Outfit md:text-3xl">
          Menu QR Code
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Share your interactive digital menu with your customers instantly
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Generator controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80">
            <h3 className="text-base font-bold text-slate-200 mb-2 flex items-center gap-2">
              <QrCode className="h-4 w-4 text-primary-400" />
              <span>QR Code Settings</span>
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-6">
              This code links directly to your public digital menu page. Customers can point their phone cameras at the printout to open the menu instantly, no apps required!
            </p>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-850 flex flex-col gap-1.5">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Destination URL</span>
                <span className="text-xs font-semibold text-primary-400 truncate select-all">
                  {window.location.origin}/menu/{restaurant?.slug}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={handleDownload}
                  disabled={loading || !qrBlobUrl}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white font-bold text-sm shadow-md shadow-primary-500/10 active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100"
                >
                  <Download className="h-4 w-4" />
                  <span>Download PNG</span>
                </button>

                <button
                  onClick={handlePrint}
                  disabled={loading || !qrBlobUrl}
                  className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1b2344] hover:bg-[#252f5c] border border-slate-800 text-slate-200 font-bold text-sm transition-all active:scale-[0.98] disabled:opacity-50"
                >
                  <Printer className="h-4 w-4" />
                  <span>Print Template</span>
                </button>
              </div>

              <button
                onClick={fetchQRCode}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold hover:bg-slate-900/35 transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh Code</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Printed Table Card Preview Mockup */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass rounded-2xl p-6 bg-[#0e142a]/40 border border-slate-800/80 flex flex-col items-center">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-6 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-400" />
              <span>Desk Display Preview</span>
            </h3>

            {/* Visual representation of a physical wooden table card holder */}
            <div className="relative p-12 bg-gradient-to-b from-[#1b1c24] to-[#121319] rounded-[32px] border border-slate-850 shadow-2xl flex flex-col items-center justify-center w-full max-w-[420px] aspect-[3/4]">
              {/* Table Card Holder Background */}
              <div className="absolute inset-0 bg-radial-gradient opacity-10 pointer-events-none rounded-[32px]"></div>

              {/* White Printable Card Insert Mockup */}
              <div className="bg-white rounded-2xl p-8 flex flex-col items-center justify-between text-slate-900 shadow-xl border border-white/20 aspect-[3/4] w-full max-w-[280px]">
                <div className="text-center">
                  <h4 className="text-lg font-extrabold tracking-tight text-slate-950 truncate max-w-[220px]">
                    {restaurant?.name || 'Bella Italia'}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
                    Scan To Browse Menu
                  </p>
                </div>

                {/* QR Display box */}
                <div className="bg-slate-100/85 p-3 rounded-xl border border-slate-200/50 flex items-center justify-center my-6">
                  {loading ? (
                    <div className="h-[140px] w-[140px] flex items-center justify-center">
                      <Loader2 className="h-8 w-8 animate-spin text-primary-500" />
                    </div>
                  ) : error ? (
                    <div className="h-[140px] w-[140px] flex flex-col items-center justify-center text-center text-rose-500 p-2">
                      <AlertCircle className="h-6 w-6 mb-1" />
                      <span className="text-[10px] font-semibold">{error}</span>
                    </div>
                  ) : (
                    <img
                      src={qrBlobUrl}
                      alt="Restaurant Table QR code"
                      className="h-[140px] w-[140px] object-contain block"
                    />
                  )}
                </div>

                <div className="text-center border-t border-slate-100 pt-3 w-full">
                  <span className="text-[8px] font-bold text-primary-500 uppercase tracking-widest">
                    Powered By MenuGen
                  </span>
                </div>
              </div>

              {/* Acrylic base shadow effect under card */}
              <div className="w-[310px] h-6 bg-[#040406]/90 border border-slate-900/40 rounded-full blur-[3px] mt-6 flex items-center justify-center">
                <div className="w-[280px] h-[3px] bg-slate-800/10 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCodeGenerator;
