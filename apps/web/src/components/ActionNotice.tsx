import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';

export function notifyAction(message: string) {
  if (typeof window !== 'undefined')
    window.dispatchEvent(new CustomEvent('viva:action', { detail: message }));
}
export default function ActionNotice() {
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    const show = (event: Event) =>
      setNotice({ text: (event as CustomEvent<string>).detail, id: Date.now() });
    window.addEventListener('viva:action', show);
    return () => window.removeEventListener('viva:action', show);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6500);
    return () => clearTimeout(timer);
  }, [notice]);
  return (
    notice && (
      <div className="toast mutation-toast summary-no-print" role="status">
        <CheckCircle2 size={20} />
        <span>{notice.text}</span>
        <button onClick={() => setNotice(null)} aria-label="Fechar notificação de alteração">
          <X size={18} />
        </button>
      </div>
    )
  );
}
