import { useEffect, useState } from 'react';
import { Navigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { postsSvc, seedCommunity, notify } from '@/services/gamificationService';
import { store } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import { Heart, MessageCircle, Plus, Send, Tag } from 'lucide-react';

const TAGS = ['Machine Learning', 'Projects', 'Generative AI', 'Study Tips', 'Web Development', 'Random'];

export default function Community() {
  const { user } = useAuth();
  const t = useT();
  const [, force] = useState(0);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState(TAGS[0]);

  useEffect(() => {
    if (!user) return;
    seedCommunity(store.listUsers().filter((u) => u.role !== 'TEACHER' && u.role !== 'ADMIN').slice(0, 3).map((u) => ({ id: u.id, name: u.name, avatar: u.avatar })));
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const posts = postsSvc.list();

  const publish = () => {
    if (title.trim().length < 4 || body.trim().length < 10) {
      toast.error(t('Give your post a title and a few sentences first.'));
      return;
    }
    postsSvc.create(user.id, user.name, title.trim(), body.trim(), tag, user.avatar);
    setTitle(''); setBody(''); setShowForm(false);
    toast.success(t('Posted!'), { description: t('Your post is live in the community feed.') });
    force((n) => n + 1);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('Community')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Questions, project shares and wins from fellow learners.')}
          </p>
        </div>
        <Button className="rounded-full" onClick={() => setShowForm(!showForm)}>
          <Plus className="mr-1.5 h-4 w-4" /> {t('New post')}
        </Button>
      </div>

      {showForm && (
        <div className="soft-card mt-5 space-y-3 p-5 animate-rise">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t('Post title…')}
            className="h-10 w-full rounded-xl border border-violet-500/20 bg-card px-3 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={4}
            placeholder={t('Share your question, project or win…')}
            className="w-full resize-none rounded-xl border border-violet-500/20 bg-card p-3 text-sm outline-none focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Tag className="h-4 w-4 text-muted-foreground" />
            {TAGS.map((tg) => (
              <button
                key={tg}
                onClick={() => setTag(tg)}
                className={`rounded-full px-3 py-1 text-[11px] font-bold ${tag === tg ? 'bg-primary text-white' : 'bg-violet-500/10 text-violet-600 hover:bg-violet-500/15'}`}
              >
                {tg}
              </button>
            ))}
            <Button size="sm" className="ml-auto rounded-full" onClick={publish}>
              <Send className="mr-1.5 h-3.5 w-3.5" /> {t('Publish')}
            </Button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-4">
        {posts.map((p) => {
          const liked = p.likes.includes(user.id);
          return (
            <article key={p.id} className="soft-card p-5 transition-all hover:shadow-lg">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-violet-500/20 to-sky-500/20 text-xs font-extrabold text-primary">
                  {p.avatar ? <img src={p.avatar} alt={p.authorName} className="h-full w-full object-cover" /> : p.authorName.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <p className="text-sm font-bold">{p.authorName}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(p.createdAt).toLocaleString()} · <span className="font-semibold text-violet-600">#{p.tag}</span>
                  </p>
                </div>
              </div>
              <h2 className="mt-3 font-bold">{p.title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
              <div className="mt-4 flex items-center gap-4 border-t pt-3">
                <button
                  onClick={() => { postsSvc.toggleLike(p.id, user.id); force((n) => n + 1); }}
                  className={`flex items-center gap-1.5 text-xs font-bold transition-colors ${liked ? 'text-rose-500' : 'text-muted-foreground hover:text-rose-500'}`}
                >
                  <Heart className={`h-4 w-4 ${liked ? 'fill-rose-500' : ''}`} /> {p.likes.length}
                </button>
                <button
                  className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary"
                  onClick={() => {
                    notify(p.authorId, 'COMMUNITY', `${user.name} replied to your post "${p.title}".`);
                    toast.success(t('Notification sent'), { description: t('The author has been notified of your interest.') });
                  }}
                >
                  <MessageCircle className="h-4 w-4" /> {t('Reply')}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
