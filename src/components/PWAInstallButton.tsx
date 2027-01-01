import { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  return (
    <>
      {isInstallable ? (
        <button
          type="button"
          onClick={install}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-navy-primary hover:bg-navy-primary-hover dark:bg-dark-primary text-white dark:text-dark-on-primary text-[14px] font-bold inline-flex items-center gap-2 transition-transform duration-100 active:scale-95 whitespace-nowrap"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>تثبيت التطبيق على أندرويد</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-navy-container text-navy-on-container dark:bg-dark-primary-container dark:text-dark-on-primary-container border border-app-border text-[14px] font-bold inline-flex items-center gap-2 hover:opacity-90 transition-opacity whitespace-nowrap"
        >
          <Smartphone className="w-4 h-4" aria-hidden="true" />
          <span>{isIOS ? 'طريقة التثبيت على iPhone' : 'طريقة التثبيت على الهاتف'}</span>
        </button>
      )}

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-guide-title"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto bg-app-surface border border-app-border rounded-2xl p-5 sm:p-6 flex flex-col gap-4 shadow-xl">
            <div className="flex items-center justify-between gap-2">
              <h3 id="install-guide-title" className="text-[18px] font-bold text-app-text">
                {isIOS ? 'التثبيت على iPhone / iPad' : 'التثبيت على هاتف أندرويد'}
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="إغلاق"
                className="min-w-[36px] min-h-[36px] rounded-lg inline-flex items-center justify-center text-app-muted hover:text-app-text hover:bg-app-surface-subtle"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="text-[14px] font-semibold text-app-muted list-decimal list-inside flex flex-col gap-2 leading-relaxed">
                <li>افتح رابط التطبيق في متصفح Safari.</li>
                <li>اضغط على زر المشاركة (Share) أسفل الشاشة.</li>
                <li>اختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».</li>
              </ol>
            ) : (
              <div className="text-[14px] font-semibold text-app-muted flex flex-col gap-3 leading-relaxed">
                <div>
                  <p className="font-bold text-app-text mb-1">الطريقة السريعة (بدون كابل):</p>
                  <p>افتح الرابط في Chrome على هاتفك ← القائمة (⋮) ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».</p>
                </div>
                <div>
                  <p className="font-bold text-app-text mb-1">التثبيت بالكابل (APK / Android Studio):</p>
                  <p>صدّر المشروع، افتح مجلد <span className="font-mono text-[13px]" dir="ltr">android/</span> في Android Studio، وصل الهاتف بالكابل مع تفعيل USB Debugging، ثم اضغط Run ▶.</p>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[44px] rounded-xl bg-navy-primary dark:bg-dark-primary text-white dark:text-dark-on-primary text-[14px] font-bold"
            >
              حسناً
            </button>
          </div>
        </div>
      )}
    </>
  );
}
