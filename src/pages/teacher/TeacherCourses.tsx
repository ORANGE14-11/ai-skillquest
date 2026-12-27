import { useMemo, useState } from 'react';
import { Link, Navigate } from 'react-router';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import type { Course, Lesson } from '@/data/courses';
import { parseLessonMarkup } from '@/lib/contentBlocks';
import type { TileTone } from '@/data/paths';
import { uid } from '@/lib/store';
import { courseLessonsTotal } from '@/data/courses';
import { saveCustomCourse, teacherCourses } from '@/services/courseService';
import {
  createServerCourse,
  createServerLesson,
  deleteServerLesson,
  updateServerCourse,
  uploadKnowledgeDocument,
  type SyncResult,
} from '@/services/serverSync';
import PathIcon from '@/components/PathIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useT } from '@/i18n';
import {
  BookOpen, ChevronDown, Eye, EyeOff, GraduationCap, Layers, Plus,
  Save, Sparkles, Trash2,
} from 'lucide-react';

const TONES: TileTone[] = ['purple', 'blue', 'mint', 'peach', 'rose', 'sky'];
const ICONS = ['Code2', 'BrainCircuit', 'Bot', 'BarChart3', 'LineChart', 'PieChart', 'Network', 'Cpu', 'Globe', 'Sparkles', 'Gamepad2', 'ScanEye'];
const LEVELS: Course['level'][] = ['Beginner', 'Intermediate', 'Advanced'];

export default function TeacherCourses() {
  const { user } = useAuth();
  const t = useT();
  const [nonce, setNonce] = useState(0);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [addingModule, setAddingModule] = useState(false);
  const [moduleTitle, setModuleTitle] = useState('');
  const [lessonFor, setLessonFor] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonBody, setLessonBody] = useState('');
  const [lessonType, setLessonType] = useState<'text' | 'code' | 'quiz'>('text');
  const [lessonCode, setLessonCode] = useState('');
  const [quizQ, setQuizQ] = useState('');
  const [quizOpts, setQuizOpts] = useState('');
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizWhy, setQuizWhy] = useState('');

  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState<Course['level']>('Beginner');
  const [tone, setTone] = useState<TileTone>('purple');
  const [icon, setIcon] = useState('Sparkles');

  const courses = useMemo(
    () => (user ? teacherCourses(user.id) : []),
    [user, nonce],
  );

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'TEACHER' && user.role !== 'ADMIN')
    return <Navigate to="/dashboard" replace />;

  const refresh = () => setNonce((n) => n + 1);
  const reportSync = (work: Promise<SyncResult>) => {
    void work.then((result) => {
      if (result === 'SYNCED') toast.success('Saved to MySQL through the REST API.');
      if (result === 'ERROR') toast.warning('Saved locally; server synchronization failed.');
    });
  };

  const createCourse = () => {
    if (!title.trim()) {
      toast.error(t('Please give your course a title.'));
      return;
    }
    const course: Course = {
      id: `custom-${uid()}`,
      title: title.trim(),
      tagline: tagline.trim() || t('A brand-new course'),
      description: description.trim() || t('Course description coming soon.'),
      level,
      tone,
      icon,
      instructor: { name: user.name, role: t('Course Instructor'), bio: '' },
      weeks: 4,
      skills: [],
      prerequisites: [t('None')],
      objectives: [],
      rating: 5,
      learners: 0,
      modules: [],
      published: false,
      custom: true,
      ownerId: user.id,
    };
    saveCustomCourse(course);
    reportSync(createServerCourse(course));
    setTitle(''); setTagline(''); setDescription('');
    setCreating(false);
    setOpenId(course.id);
    refresh();
    toast.success(t('Course created — add modules and lessons, then publish.'));
  };

  const update = (course: Course) => {
    saveCustomCourse(course);
    reportSync(updateServerCourse(course));
    refresh();
  };

  const addModule = (course: Course) => {
    if (!moduleTitle.trim()) return;
    update({ ...course, modules: [...course.modules, { id: `m-${uid()}`, title: moduleTitle.trim(), lessons: [] }] });
    setModuleTitle('');
    setAddingModule(false);
  };

  const resetLessonForm = () => {
    setLessonTitle('');
    setLessonBody('');
    setLessonCode('');
    setQuizQ('');
    setQuizOpts('');
    setQuizCorrect(0);
    setQuizWhy('');
    setLessonFor(null);
  };

  const addLesson = (course: Course, moduleId: string) => {
    if (!lessonTitle.trim()) {
      toast.error(t('Please give your lesson a title.'));
      return;
    }
    const paragraphs = lessonBody.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
    const blocks = parseLessonMarkup(lessonBody);
    const minutes = Math.max(3, Math.round(paragraphs.join(' ').split(/\s+/).filter(Boolean).length / 120) || 3);
    const options = quizOpts.split('\n').map((s) => s.trim()).filter(Boolean);
    const lesson: Lesson = {
      id: `l-${uid()}`,
      title: lessonTitle.trim(),
      type: lessonType,
      minutes,
      content: paragraphs.length ? paragraphs : [t('Content coming soon.')],
      ...(blocks.length ? { blocks } : {}),
      ...(lessonType === 'code' && lessonCode.trim()
        ? { code: { lang: 'python', snippet: lessonCode.trim() } }
        : {}),
      ...(lessonType === 'quiz'
        ? {
            quiz: {
              question: quizQ.trim() || lessonTitle.trim(),
              options: options.length >= 2 ? options : [t('True'), t('False')],
              correct: Math.min(Math.max(0, quizCorrect), Math.max(0, options.length - 1)),
              explanation: quizWhy.trim(),
            },
          }
        : {}),
    };
    const course2: Course = {
      ...course,
      modules: course.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: [...m.lessons, lesson] } : m,
      ),
    };
    update(course2);
    reportSync(createServerLesson(course.id, moduleId, lesson));
    resetLessonForm();
    toast.success(t('Lesson added.'));
  };

  const removeLesson = (course: Course, moduleId: string, lessonId: string) => {
    update({
      ...course,
      modules: course.modules.map((m) =>
        m.id === moduleId ? { ...m, lessons: m.lessons.filter((l) => l.id !== lessonId) } : m,
      ),
    });
    reportSync(deleteServerLesson(course.id, lessonId));
  };

  const removeModule = (course: Course, moduleId: string) => {
    const removed = course.modules.find((module) => module.id === moduleId);
    update({ ...course, modules: course.modules.filter((m) => m.id !== moduleId) });
    removed?.lessons.forEach((lesson) => reportSync(deleteServerLesson(course.id, lesson.id)));
  };

  const togglePublish = (course: Course) => {
    if (!course.published && courseLessonsTotal(course) === 0) {
      toast.error(t('Add at least one lesson before publishing.'));
      return;
    }
    update({ ...course, published: !course.published });
    toast.success(course.published ? t('Course unpublished.') : t('Course published — students can now find it!'));
  };

  const uploadKnowledge = (course: Course) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.pdf,.docx,.pptx,.txt,.md';
    input.onchange = () => {
      const file = input.files?.[0];
      if (file) reportSync(uploadKnowledgeDocument(course.id, file.name.replace(/\.[^.]+$/, ''), file));
    };
    input.click();
  };

  const inputCls =
    'rounded-xl border border-violet-500/20 bg-card px-3.5 py-2.5 text-sm outline-none transition-all focus:border-primary/40 focus:ring-4 focus:ring-violet-500/20';

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight">{t('My Courses')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Build your own courses — add modules, write lessons, publish to the catalog.')}
          </p>
        </div>
        <Button className="rounded-full" onClick={() => setCreating((v) => !v)}>
          <Plus className="mr-1.5 h-4 w-4" /> {t('New course')}
        </Button>
      </div>

      {/* create form */}
      {creating && (
        <div className="soft-card mt-6 space-y-4 p-6">
          <h2 className="text-sm font-extrabold">{t('Course basics')}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t('Course title')} className={inputCls} />
            <Input value={tagline} onChange={(e) => setTagline(e.target.value)} placeholder={t('Short tagline')} className={inputCls} />
          </div>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder={t('What will students learn?')} rows={3} className={inputCls} />

          <div className="flex flex-wrap gap-4">
            <div>
              <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">{t('Level')}</p>
              <div className="flex gap-1.5">
                {LEVELS.map((l) => (
                  <button key={l} onClick={() => setLevel(l)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${level === l ? 'bg-primary text-white' : 'bg-violet-500/10 text-muted-foreground hover:text-primary'}`}>
                    {t(l)}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">{t('Color')}</p>
              <div className="flex gap-1.5">
                {TONES.map((tn) => (
                  <button key={tn} onClick={() => setTone(tn)} title={tn}
                    className={`h-7 w-7 rounded-full transition-transform ${tone === tn ? 'scale-110 ring-2 ring-primary ring-offset-2 ring-offset-card' : ''} bg-gradient-to-br`}
                    style={{
                      backgroundImage:
                        tn === 'purple' ? 'linear-gradient(135deg,#c4b5fd,#a78bfa)' :
                        tn === 'blue' ? 'linear-gradient(135deg,#93c5fd,#60a5fa)' :
                        tn === 'mint' ? 'linear-gradient(135deg,#6ee7b7,#34d399)' :
                        tn === 'peach' ? 'linear-gradient(135deg,#fdba74,#fb923c)' :
                        tn === 'rose' ? 'linear-gradient(135deg,#f9a8d4,#f472b6)' :
                        'linear-gradient(135deg,#67e8f9,#22d3ee)',
                    }} />
                ))}
              </div>
            </div>
            <div>
              <p className="mb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-muted-foreground">{t('Icon')}</p>
              <div className="flex max-w-xs flex-wrap gap-1.5">
                {ICONS.map((ic) => (
                  <button key={ic} onClick={() => setIcon(ic)}
                    className={`flex h-8 w-8 items-center justify-center rounded-xl transition-all ${icon === ic ? 'bg-primary text-white' : 'bg-violet-500/10 text-muted-foreground hover:text-primary'}`}>
                    <PathIcon name={ic} className="h-4 w-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button className="rounded-full" onClick={createCourse}>
              <Save className="mr-1.5 h-4 w-4" /> {t('Create course')}
            </Button>
            <Button variant="ghost" className="rounded-full" onClick={() => setCreating(false)}>{t('Cancel')}</Button>
          </div>
        </div>
      )}

      {/* course list */}
      <div className="mt-6 space-y-4">
        {courses.map((c) => {
          const open = openId === c.id;
          const lessons = courseLessonsTotal(c);
          return (
            <div key={c.id} className="soft-card overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 p-5">
                <div className={`tile-${c.tone} flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl`}>
                  <PathIcon name={c.icon} className="h-6 w-6 text-foreground/60" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-bold">{c.title}</p>
                    <Badge variant={c.published ? 'default' : 'secondary'} className="rounded-full">
                      {c.published ? t('Published') : t('Draft')}
                    </Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {c.modules.length} {t('modules')} · {lessons} {t('lessons')} · {t(c.level)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="ghost" className="rounded-full" onClick={() => setOpenId(open ? null : c.id)}>
                    <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} /> {t('Edit')}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-full bg-card" asChild>
                    <Link to={`/courses/${c.id}`}><Eye className="mr-1 h-3.5 w-3.5" /> {t('Preview')}</Link>
                  </Button>
                  <Button size="sm" className="rounded-full" onClick={() => togglePublish(c)}>
                    {c.published ? <EyeOff className="mr-1 h-3.5 w-3.5" /> : <GraduationCap className="mr-1 h-3.5 w-3.5" />}
                    {c.published ? t('Unpublish') : t('Publish')}
                  </Button>
                </div>
              </div>

              {open && (
                <div className="space-y-3 border-t bg-violet-500/[0.03] p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
                    <p className="text-xs text-muted-foreground">Add a real PDF, DOCX, PPTX, TXT or MD file to this course’s server-side RAG knowledge base.</p>
                    <Button size="sm" variant="outline" className="bg-card" onClick={() => uploadKnowledge(c)}>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" /> Add RAG document
                    </Button>
                  </div>
                  {c.modules.map((m, mi) => (
                    <div key={m.id} className="rounded-2xl border border-violet-500/15 bg-card p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="flex items-center gap-2 text-sm font-bold">
                          <Layers className="h-4 w-4 text-primary" /> {mi + 1}. {m.title}
                        </p>
                        <div className="flex gap-1.5">
                          <Button size="sm" variant="ghost" className="h-7 rounded-full px-2.5 text-xs" onClick={() => { setLessonFor(lessonFor === m.id ? null : m.id); setAddingModule(false); }}>
                            <Plus className="mr-1 h-3 w-3" /> {t('Lesson')}
                          </Button>
                          <Button size="sm" variant="ghost" className="h-7 rounded-full px-2.5 text-xs text-rose-500" onClick={() => removeModule(c, m.id)}>
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      {lessonFor === m.id && (
                        <div className="mt-3 space-y-2 rounded-xl border border-dashed border-primary/40 bg-violet-500/5 p-3">
                          <div className="flex gap-1.5">
                            {(['text', 'code', 'quiz'] as const).map((lt) => (
                              <button
                                key={lt}
                                type="button"
                                onClick={() => setLessonType(lt)}
                                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                                  lessonType === lt
                                    ? 'bg-primary text-primary-foreground'
                                    : 'bg-muted text-muted-foreground hover:bg-muted/70'
                                }`}
                              >
                                {lt === 'text' ? t('Text') : lt === 'code' ? t('Code') : t('Quiz')}
                              </button>
                            ))}
                          </div>
                          <Input
                            value={lessonTitle}
                            onChange={(e) => setLessonTitle(e.target.value)}
                            placeholder={t('Lesson title')}
                            className={inputCls}
                            autoFocus
                          />
                          <Textarea
                            value={lessonBody}
                            onChange={(e) => setLessonBody(e.target.value)}
                            placeholder={t('Lesson content (paragraphs separated by blank lines)')}
                            rows={3}
                            className={inputCls}
                          />
                          <p className="text-[10px] leading-relaxed text-muted-foreground">
                            {t('Formatting: # heading · - bullet · 1. numbered · ```python code block · > note · | a | b | table')}
                          </p>
                          {lessonType === 'code' && (
                            <Textarea
                              value={lessonCode}
                              onChange={(e) => setLessonCode(e.target.value)}
                              placeholder={t('Code example shown to students (Python)')}
                              rows={5}
                              className={`${inputCls} font-mono text-xs`}
                            />
                          )}
                          {lessonType === 'quiz' && (
                            <>
                              <Input
                                value={quizQ}
                                onChange={(e) => setQuizQ(e.target.value)}
                                placeholder={t('Quiz question')}
                                className={inputCls}
                              />
                              <Textarea
                                value={quizOpts}
                                onChange={(e) => setQuizOpts(e.target.value)}
                                placeholder={t('Answer options, one per line')}
                                rows={4}
                                className={inputCls}
                              />
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{t('Correct option:')}</span>
                                <select
                                  value={quizCorrect}
                                  onChange={(e) => setQuizCorrect(Number(e.target.value))}
                                  className="rounded-md border border-border bg-background px-2 py-1 text-xs"
                                >
                                  {quizOpts.split('\n').map((s) => s.trim()).filter(Boolean).map((_, i) => (
                                    <option key={i} value={i}>{i + 1}</option>
                                  ))}
                                </select>
                              </div>
                              <Input
                                value={quizWhy}
                                onChange={(e) => setQuizWhy(e.target.value)}
                                placeholder={t('Explanation shown after answering')}
                                className={inputCls}
                              />
                            </>
                          )}
                          <div className="flex gap-2">
                            <Button size="sm" className="rounded-full" onClick={() => addLesson(c, m.id)}>{t('Add lesson')}</Button>
                            <Button size="sm" variant="ghost" className="rounded-full" onClick={resetLessonForm}>{t('Cancel')}</Button>
                          </div>
                        </div>
                      )}
                      {m.lessons.length > 0 && (
                        <ul className="mt-2 space-y-1">
                          {m.lessons.map((l) => (
                            <li key={l.id} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <BookOpen className="h-3 w-3" /> {l.title}
                              <span className="text-[10px]">· {l.minutes} min</span>
                              <button className="ml-auto text-rose-400 hover:text-rose-500" onClick={() => removeLesson(c, m.id, l.id)}>
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                  {addingModule ? (
                    <div className="flex max-w-md gap-2">
                      <Input
                        value={moduleTitle}
                        onChange={(e) => setModuleTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && addModule(c)}
                        placeholder={t('Module title')}
                        className={inputCls}
                        autoFocus
                      />
                      <Button size="sm" className="shrink-0 rounded-full" onClick={() => addModule(c)}>{t('Add')}</Button>
                      <Button size="sm" variant="ghost" className="shrink-0 rounded-full" onClick={() => { setAddingModule(false); setModuleTitle(''); }}>{t('Cancel')}</Button>
                    </div>
                  ) : (
                    <Button size="sm" variant="outline" className="rounded-full border-dashed bg-transparent" onClick={() => { setAddingModule(true); setLessonFor(null); }}>
                      <Plus className="mr-1.5 h-3.5 w-3.5" /> {t('Add module')}
                    </Button>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {courses.length === 0 && !creating && (
          <div className="soft-card p-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-violet-400" />
            <p className="mt-3 text-sm font-bold">{t('No courses yet')}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t('Create your first course and share it with every student on the platform.')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
