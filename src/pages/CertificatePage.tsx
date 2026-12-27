import { useMemo } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { certificateFor, getCourse } from '@/services/courseService';
import PathIcon from '@/components/PathIcon';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n';
import { Award, Download, Printer } from 'lucide-react';

export default function CertificatePage() {
  const { user } = useAuth();
  const t = useT();
  const { courseId = '' } = useParams();

  const course = useMemo(() => getCourse(courseId, user?.id), [courseId, user?.id]);
  const cert = useMemo(
    () => (user ? certificateFor(user.id, courseId) : undefined),
    [user, courseId],
  );

  if (!user) return <Navigate to="/login" replace />;
  if (!course || !cert)
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <p className="text-sm text-muted-foreground">
          {t('No certificate yet — complete every lesson in this course to earn one.')}
        </p>
        <Button asChild className="mt-4 rounded-full">
          <Link to={`/courses/${courseId}`}>{t('Back to course')}</Link>
        </Button>
      </div>
    );

  const issued = new Date(cert.issuedAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-wrap justify-center gap-3 print:hidden">
        <Button className="rounded-full" onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" /> {t('Print / Save as PDF')}
        </Button>
        <Button variant="outline" className="rounded-full bg-card" asChild>
          <Link to="/paths">
            <Download className="mr-2 h-4 w-4" /> {t('Browse more courses')}
          </Link>
        </Button>
      </div>

      <div className="relative overflow-hidden rounded-3xl border-4 border-[#5425E8]/60 bg-gradient-to-br from-[#171326] via-[#100D1C] to-[#1d1430] p-10 text-center shadow-2xl shadow-violet-500/20 sm:p-14">
        {/* decorative corners */}
        <div className="pointer-events-none absolute left-4 top-4 h-16 w-16 rounded-tl-3xl border-l-4 border-t-4 border-[#9B7BFF]/50" />
        <div className="pointer-events-none absolute right-4 top-4 h-16 w-16 rounded-tr-3xl border-r-4 border-t-4 border-[#9B7BFF]/50" />
        <div className="pointer-events-none absolute bottom-4 left-4 h-16 w-16 rounded-bl-3xl border-b-4 border-l-4 border-[#9B7BFF]/50" />
        <div className="pointer-events-none absolute bottom-4 right-4 h-16 w-16 rounded-br-3xl border-b-4 border-r-4 border-[#9B7BFF]/50" />

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#5425E8] to-[#9B7BFF] shadow-lg shadow-violet-500/40">
          <Award className="h-8 w-8 text-white" />
        </div>
        <p className="mt-4 text-xs font-extrabold uppercase tracking-[0.3em] text-[#9B7BFF]">
          AI SkillQuest · {t('Certificate of Completion')}
        </p>
        <p className="mt-6 text-sm text-[#938AA8]">{t('This certificate is proudly presented to')}</p>
        <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
          {user.name}
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-[#938AA8]">
          {t('for successfully completing every lesson of')}
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <PathIcon name={course.icon} className="h-6 w-6 text-[#9B7BFF]" />
          <span className="font-display text-xl font-extrabold text-white">{course.title}</span>
        </div>
        <p className="mt-2 text-xs font-semibold text-[#938AA8]">
          {course.modules.length} {t('modules')} · {course.skills.join(' · ')}
        </p>

        <div className="mt-10 flex items-center justify-center gap-10 text-left">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#938AA8]">{t('Issued')}</p>
            <p className="text-sm font-bold text-white">{issued}</p>
          </div>
          <div className="h-8 w-px bg-[#302744]" />
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#938AA8]">{t('Instructor')}</p>
            <p className="text-sm font-bold text-white">{course.instructor.name}</p>
          </div>
          <div className="h-8 w-px bg-[#302744]" />
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#938AA8]">{t('Certificate ID')}</p>
            <p className="font-mono text-xs font-bold text-white">{cert.id}</p>
          </div>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-muted-foreground print:hidden">
        {t('Certificates are stored in your browser and verified by your account.')}
      </p>
    </div>
  );
}
