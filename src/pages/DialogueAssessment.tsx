import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { dialogueScript, dialogueTargets, finishDialogue, getAssessment } from '@/services/assessmentService';
import { evaluateDialogueTurn } from '@/services/aiServices';
import { COMPETENCY_MAP } from '@/data/content';
import type { CompetencyCode, DialogueTurn } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Bot, User, MessagesSquare } from 'lucide-react';

export default function DialogueAssessment() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [assessment, setAssessment] = useState(() => getAssessment(id ?? ''));
  const targets = useMemo(
    () => (assessment ? dialogueTargets(assessment) : []),
    [assessment]
  );
  const [targetIdx, setTargetIdx] = useState(0);
  const [turns, setTurns] = useState<DialogueTurn[]>([]);
  const [followIdx, setFollowIdx] = useState(-1); // -1 = opener not yet answered
  const [input, setInput] = useState('');
  const [allResults, setAllResults] = useState<{ competency: CompetencyCode; score: number; turns: DialogueTurn[] }[]>([]);

  useEffect(() => {
    if (!assessment) return;
    if (assessment.status === 'OBJECTIVE') navigate(`/assessment/${assessment.id}`, { replace: true });
    else if (assessment.status === 'PRACTICAL') navigate(`/assessment/${assessment.id}/practical`, { replace: true });
    else if (assessment.status === 'COMPLETED') navigate(`/assessment/${assessment.id}/result`, { replace: true });
  }, [assessment, navigate]);

  const currentCode = targets[targetIdx];
  const script = currentCode ? dialogueScript(currentCode) : null;

  // Start the first dialogue when its target becomes available.
  useEffect(() => {
    if (!script || turns.length > 0) return;
    const frame = requestAnimationFrame(() => {
      setTurns([{ role: 'AI', text: script.opener }]);
      setFollowIdx(-1);
      setInput('');
    });
    return () => cancelAnimationFrame(frame);
    // The script is derived from the current target; turns are intentionally preserved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetIdx]);

  if (!user) return <Navigate to="/login" replace />;
  if (!assessment || assessment.userId !== user.id) return <Navigate to="/dashboard" replace />;
  if (!script) return null;
  const comp = COMPETENCY_MAP[currentCode];

  const send = () => {
    if (input.trim().length < 3) return;
    const rubric =
      followIdx === -1
        ? script.followUps[0].rubric // opener graded against first follow-up rubric dimensions loosely
        : script.followUps[followIdx].rubric;
    const g = evaluateDialogueTurn(currentCode, rubric, input);
    const userTurn: DialogueTurn = { role: 'USER', text: input, score: g.score, feedback: g.feedback };
    const nextFollow = followIdx + 1;
    const newTurns: DialogueTurn[] = [...turns, userTurn];

    if (nextFollow < script.followUps.length) {
      newTurns.push({ role: 'AI', text: script.followUps[nextFollow].question });
      setFollowIdx(nextFollow);
    }
    setTurns(newTurns);
    setInput('');

    if (nextFollow >= script.followUps.length) {
      // dialogue complete — score all user turns
      const userTurns = newTurns.filter((t) => t.role === 'USER');
      const score = Math.round(userTurns.reduce((s, t) => s + (t.score ?? 0), 0) / userTurns.length);
      const results = [...allResults, { competency: currentCode, score, turns: newTurns }];
      setAllResults(results);
      setTimeout(() => {
        if (targetIdx + 1 < targets.length) {
          setTargetIdx(targetIdx + 1);
        } else {
          const updated = finishDialogue({ ...assessment }, results);
          setAssessment(updated);
          navigate(`/assessment/${updated.id}/practical`);
        }
      }, 1600);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-6 text-center">
        <MessagesSquare className="mx-auto h-8 w-8 text-primary" />
        <h1 className="mt-2 text-2xl font-bold">Dialogue assessment</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The AI interviews you on your two weakest dimensions ·{' '}
          <span className="font-medium text-foreground">
            {targetIdx + 1} of {targets.length}: {comp.name}
          </span>
        </p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Badge style={{ backgroundColor: comp.color }} className="text-white">{comp.shortName}</Badge>
            <CardDescription>Answer naturally — the AI grades your reasoning, not your grammar.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="max-h-[46vh] space-y-4 overflow-y-auto pr-1">
            {turns.map((t, i) => (
              <div key={i} className={`flex gap-3 ${t.role === 'USER' ? 'justify-end' : ''}`}>
                {t.role === 'AI' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${t.role === 'USER' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                  <p>{t.text}</p>
                  {t.feedback && (
                    <p className="mt-2 border-t border-black/10 pt-2 text-xs opacity-90 dark:border-white/10">
                      {t.score}/100 — {t.feedback}
                    </p>
                  )}
                </div>
                {t.role === 'USER' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <Textarea
              rows={2}
              placeholder="Type your reply…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            <Button onClick={send} className="self-end">Send</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
