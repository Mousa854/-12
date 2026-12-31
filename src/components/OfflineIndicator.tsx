import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 inset-x-4 z-50 max-w-md mx-auto bg-cat-growth text-on-cat-growth border border-cat-growth-border dark:bg-[#362609] dark:text-[#FDE68A] dark:border-[#694B14] rounded-xl px-4 py-2.5 shadow-md flex items-center justify-center gap-2 text-[13px] font-bold"
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>وضع بدون اتصال — بياناتك محفوظة وتعمل محلياً</span>
    </div>
  );
}
