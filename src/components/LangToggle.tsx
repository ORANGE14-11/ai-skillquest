import { Languages } from 'lucide-react';
import { useLang, setLang } from '@/i18n';

export default function LangToggle() {
  const lang = useLang();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
      title={lang === 'en' ? '切换为中文' : 'Switch to English'}
      className="inline-flex items-center gap-1 rounded-full glass-border bg-black/20 px-2.5 py-1 text-xs font-semibold tracking-wide text-muted-foreground transition-all hover:border-primary/60 hover:text-foreground"
    >
      <Languages className="h-3.5 w-3.5 text-primary" />
      {lang === 'en' ? 'EN · 中' : '中 · EN'}
    </button>
  );
}
