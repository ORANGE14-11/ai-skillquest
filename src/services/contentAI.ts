import type {
  ChatMessage,
  GeneratedQuestion,
  Material,
  TutorMode,
} from '@/types';
import { uid } from '@/lib/store';

// ── simulated document/content AI ──────────────────────────────────────────
// Deterministic heuristics standing in for the LLM pipeline
// (extraction → chunking → topic identification → generation → tutoring).

const STOPWORDS = new Set(
  ('the,a,an,and,or,but,if,then,else,when,at,by,for,with,about,into,through,during,before,after,above,below,to,from,up,down,in,out,on,off,over,under,again,further,once,here,there,all,any,both,each,few,more,most,other,some,such,no,nor,not,only,own,same,so,than,too,very,can,will,just,should,now,is,are,was,were,be,been,being,have,has,had,having,do,does,did,doing,would,could,ought,i,you,he,she,it,we,they,them,his,her,its,our,their,this,that,these,those,am,of,also,may,might,must,shall,us,me,my,your,him,one,two,new,used,using,use,often,within,without,because,while,where,which,who,whom,what,how,why,between,per,via,e.g,i.e,etc')
    .split(',')
);

// words that make a bigram a verb phrase rather than a concept — exclude from topics
const VERB_WORDS = new Set(
  ('moves,requests,gets,uses,makes,means,occurs,allows,stores,switches,decides,assigns,runs,needs,wants,gives,becomes,includes,contains,handles,manages,creates,breaks,suffers,requires,waits,completes,expires,happens,degenerates,helps,keeps,holds,picks,leaves,enters,leads,takes,works,seems,looks,knows,finds,says,tells,moves,comes,goes,puts,set,sets,say,said,gets,getting,made,making,using,used')
    .split(',')
);

const GENERIC_HEADS = new Set(
  ('process,processes,system,operating,cpu,time,state,program,information,data,work,user,example,part,section,point,case,line')
    .split(',')
);

const sentences = (text: string): string[] =>
  text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 30);

function keywords(text: string): Map<string, number> {
  const freq = new Map<string, number>();
  const words = text.toLowerCase().match(/[a-z][a-z-]{2,}/g) ?? [];
  for (const w of words) {
    if (STOPWORDS.has(w)) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  return freq;
}

/** bigram-aware topic extraction: scores frequent terms + repeated capitalized phrases */
export function extractTopics(content: string, maxTopics = 6): string[] {
  const sents = sentences(content);
  const freq = keywords(content);
  // multi-word keyphrases: consecutive significant words appearing together
  const phraseFreq = new Map<string, number>();
  for (const s of sents) {
    // extract bigrams within comma/semicolon-free segments so that list items
    // ("new, ready, running, …") don't produce fake cross-item phrases
    for (const segment of s.split(/[,;:()—–-]+/)) {
      const words = segment.toLowerCase().match(/[a-z][a-z-]{2,}/g) ?? [];
      for (let i = 0; i < words.length - 1; i++) {
        if (STOPWORDS.has(words[i]) || STOPWORDS.has(words[i + 1])) continue;
        if (VERB_WORDS.has(words[i]) || VERB_WORDS.has(words[i + 1])) continue;
        const phrase = `${words[i]} ${words[i + 1]}`;
        phraseFreq.set(phrase, (phraseFreq.get(phrase) ?? 0) + 1);
      }
    }
  }
  const scored = [...phraseFreq.entries()]
    .filter(([p, c]) => c >= 2 || !GENERIC_HEADS.has(p.split(' ')[0]))
    .map(([p, c]) => ({ p, s: c * 2 + (freq.get(p.split(' ')[0]) ?? 0) }))
    .sort((a, b) => b.s - a.s);

  const picked: string[] = [];
  for (const { p } of scored) {
    if (picked.length >= maxTopics) break;
    if (!picked.some((x) => p.includes(x) || x.includes(p))) {
      picked.push(p.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }
  if (picked.length === 0) {
    for (const [w] of [...freq.entries()].sort((a, b) => b[1] - a[1]).slice(0, maxTopics)) {
      picked.push(w.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }
  return picked;
}

/** topic → related key terms (knowledge map children) */
export function topicTerms(content: string, topic: string, maxTerms = 4): string[] {
  const t = topic.toLowerCase();
  const sents = sentences(content).filter((s) => s.toLowerCase().includes(t.split(' ')[0]));
  const freq = keywords(sents.join(' '));
  t.split(' ').forEach((w) => freq.delete(w));
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxTerms)
    .map(([w]) => w);
}

// ── question generation from material ──────────────────────────────────────


function distractors(pool: string[], answer: string, n: number): string[] {
  // prefer same-length, same-case words — plausible but wrong
  const target = answer.toLowerCase().replace(/[^a-z-]/g, '');
  const answerIsVerb = VERB_WORDS.has(target);
  const scored = pool
    .filter((w) => w !== target && w.length > 2 && !target.includes(w) && !w.includes(target))
    .filter((w) => answerIsVerb || !VERB_WORDS.has(w))
    .map((w) => ({ w, d: Math.abs(w.length - target.length) + (w[0] === target[0] ? 0.5 : 0) }))
    .sort((a, b) => a.d - b.d);
  const picked: string[] = [];
  for (const { w } of scored) {
    if (picked.length >= n) break;
    if (!picked.includes(w)) picked.push(w);
  }
  return picked;
}

const shuffle = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const cap = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

/** split a sentence into word tokens, keeping punctuation attached */
const tokenize = (s: string) => s.match(/\S+/g) ?? [];

/** index of a blankable keyword token in a sentence (skip first two words, keep length ≥ 4) */
function blankableIndex(sent: string, significant: string[]): number {
  const tokens = tokenize(sent);
  for (let i = 2; i < tokens.length; i++) {
    const core = tokens[i].toLowerCase().replace(/[^a-z-]/g, '');
    if (core.length >= 4 && significant.includes(core)) return i;
  }
  return -1;
}

/** create a false version of a sentence by swapping a keyword for a plausible one */
function falsify(sent: string, significant: string[]): string {
  const tokens = tokenize(sent);
  const candidates: number[] = [];
  for (let i = 1; i < tokens.length; i++) {
    const core = tokens[i].toLowerCase().replace(/[^a-z-]/g, '');
    if (core.length >= 4 && significant.includes(core)) candidates.push(i);
  }
  if (candidates.length === 0) return sent;
  const idx = candidates[Math.floor(Math.random() * candidates.length)];
  const orig = tokens[idx].toLowerCase().replace(/[^a-z-]/g, '');
  const repl = distractors(significant, orig, 1)[0];
  if (!repl) return sent;
  // preserve capitalization of the original token
  const wasCap = /^[A-Z]/.test(tokens[idx]);
  tokens[idx] = wasCap ? cap(repl) : repl;
  return tokens.join(' ');
}

export function generateQuestionsFromMaterial(
  material: Material,
  count: number,
  topics: string[]
): GeneratedQuestion[] {
  const content = material.content;
  const freq = keywords(content);
  const significant = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([w]) => w)
    .filter((w) => !STOPWORDS.has(w));
  const allSents = sentences(content);
  const out: GeneratedQuestion[] = [];
  const used = new Set<string>();
  const usableTopics = topics.length > 0 ? topics : ['General'];


  const SHORT_TEMPLATES = [
    (t: string) => `Define ${t} as used in the material, and explain why it matters.`,
    (t: string) => `Give a concrete example of ${t} from the material and explain what it demonstrates.`,
    (t: string, t2: string) => `Compare ${t} and ${t2} as described in the material — how do they differ and when would you use each?`,
    (t: string) => `A classmate says: "${cap(t)} is not important to understand." Using evidence from the material, argue why they are right or wrong.`,
    (t: string) => `Summarize the key facts the material states about ${t}. What is the most exam-worthy detail?`,
  ];

  const mcqPool = shuffle(allSents.filter((s) => blankableIndex(s, significant) >= 0 && s.length > 50));
  const tfPool = shuffle(allSents.filter((s) => /(\bis\b|\bare\b|\bcan\b|\balways\b|\bonly\b|\bmust\b|\bnever\b)/i.test(s)));
  let mcqIdx = 0;
  let tfIdx = 0;
  let attempts = 0;
  const maxAttempts = count * 6;

  while (out.length < count && attempts < maxAttempts) {
    attempts++;
    const order = out.length % 3; // rotate MCQ / TF / SHORT
    const topic = usableTopics[out.length % usableTopics.length];

    if (order === 0) {
      // ── multiple choice: cloze deletion ──
      let made = false;
      for (let k = 0; k < mcqPool.length && !made; k++) {
        const sent = mcqPool[(mcqIdx + k) % mcqPool.length];
        const bi = blankableIndex(sent, significant);
        if (bi < 0) continue;
        const tokens = tokenize(sent);
        const answer = tokens[bi].replace(/[.,!?;:]+$/, '');
        const key = sent.slice(0, 40) + answer;
        if (used.has(key)) continue;
        const opts = distractors(significant, answer.toLowerCase(), 3);
        if (opts.length < 3) continue;
        used.add(key);
        const blanked = [...tokens];
        blanked[bi] = '_____';
        const options = shuffle([answer, ...opts]);
        out.push({
          id: uid(),
          materialId: material.id,
          classId: material.classId,
          topic,
          type: 'SINGLE_CHOICE',
          difficulty: answer.length > 8 ? 2 : 1,
          status: 'PENDING',
          source: 'AI',
          createdAt: new Date().toISOString(),
          question: `Complete the statement: "${blanked.join(' ')}"`,
          options,
          correctAnswer: options.indexOf(answer),
          explanation: `The missing term is "${answer}". Full context: ${sent}`,
        });
        mcqIdx++;
        made = true;
      }
      if (!made) continue;
    } else if (order === 1) {
      // ── true / false: verbatim or keyword-swapped ──
      let made = false;
      for (let k = 0; k < tfPool.length && !made; k++) {
        const sent = tfPool[(tfIdx + k) % tfPool.length];
        if (used.has(sent)) continue;
        used.add(sent);
        tfIdx++;
        const makeFalse = out.length % 4 >= 2; // half false
        if (!makeFalse) {
          out.push({
            id: uid(),
            materialId: material.id,
            classId: material.classId,
            topic,
            type: 'TRUE_FALSE',
            difficulty: 1,
            status: 'PENDING',
            source: 'AI',
            createdAt: new Date().toISOString(),
            question: `True or False: ${sent}`,
            options: ['True', 'False'],
            correctAnswer: 0,
            explanation: `This matches the material "${material.title}" exactly.`,
          });
        } else {
          const falseStmt = falsify(sent, significant);
          if (falseStmt === sent) continue;
          out.push({
            id: uid(),
            materialId: material.id,
            classId: material.classId,
            topic,
            type: 'TRUE_FALSE',
            difficulty: 2,
            status: 'PENDING',
            source: 'AI',
            createdAt: new Date().toISOString(),
            question: `True or False: ${falseStmt}`,
            options: ['True', 'False'],
            correctAnswer: 1,
            explanation: `This alters the original statement: "${sent}"`,
          });
        }
        made = true;
      }
      if (!made) continue;
    } else {
      // ── short answer: templated, topic-driven ──
      const tpl = SHORT_TEMPLATES[out.length % SHORT_TEMPLATES.length];
      const next = usableTopics[(out.length + 1) % usableTopics.length];
      const prompt = tpl(topic.toLowerCase(), next.toLowerCase());
      if (used.has(prompt)) continue;
      used.add(prompt);
      out.push({
        id: uid(),
        materialId: material.id,
        classId: material.classId,
        topic,
        type: 'SHORT_ANSWER',
        difficulty: 3,
        status: 'PENDING',
        source: 'AI',
        createdAt: new Date().toISOString(),
        question: prompt,
        correctAnswer: `A strong answer discusses ${topic.toLowerCase()} using specific facts and examples from the material (not just general knowledge).`,
        explanation: `Short-answer question on ${topic}. Graded by concept coverage against the material.`,
      });
    }
  }
  return out;
}

// ── AI tutor engine (mode-aware, material-grounded) ────────────────────────

/** score sentences against a query, normalized by length so long sentences don't win by bulk */
function retrieveScored(content: string, query: string): { sentence: string; score: number }[] {
  const qWords = (query.toLowerCase().match(/[a-z][a-z-]{2,}/g) ?? []).filter((w) => !STOPWORDS.has(w));
  if (qWords.length === 0) return [];
  return sentences(content)
    .map((s) => {
      const sl = s.toLowerCase();
      const hits = qWords.filter((w) => sl.includes(w)).length;
      const score = hits / Math.sqrt(sl.split(/\s+/).length);
      return { sentence: s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
}

/** best-k sentences from the single best-matching material, with attribution */
function retrieveFromMaterials(
  materials: Material[],
  query: string,
  k = 3
): { source: string; sentences: string[] } | null {
  let best: { source: string; scored: { sentence: string; score: number }[] } | null = null;
  for (const m of materials) {
    const scored = retrieveScored(m.content, query);
    if (scored.length === 0) continue;
    const top = scored[0].score + scored.length * 0.05;
    if (!best || top > best.scored[0].score + best.scored.length * 0.05) {
      best = { source: m.title, scored };
    }
  }
  if (!best) return null;
  return { source: best.source, sentences: best.scored.slice(0, k).map((x) => x.sentence) };
}

const OPENERS: Record<TutorMode, string> = {
  NORMAL: "I'm your AI tutor. I can answer from your class materials or general knowledge. What would you like to explore?",
  EXPLAIN: "Explain mode: I'll break concepts down step by step. What topic should we start with?",
  HINTS: "Hint mode: I won't give answers directly — I'll point you in the right direction. What's the question you're stuck on?",
  SOCRATIC: "Socratic mode: I'll guide you with questions instead of answers. What problem are you working on?",
  QUIZ_ME: "Quiz Me mode: give me a topic (or say 'anything') and I'll quiz you adaptively.",
  STUDY_PLAN: "Study-plan mode: tell me your goal or exam date and I'll draft a personalized plan.",
};

export function tutorOpener(mode: TutorMode): string {
  return OPENERS[mode];
}

const GREETING = /^(hi|hello|hey|yo|good (morning|afternoon|evening)|salut|hola)\b/i;
const THANKS = /^(thanks|thank you|thx|merci|ok thanks)\b/i;
const ASK_HELP = /(what can you do|how do you work|help me|show commands|^help$)/i;
const ASK_SUMMARY = /(summar|tl;dr|main points|key (points|ideas)|recap)/i;
const ASK_TOPICS = /(what topics|list (the )?topics|which topics|topics.*(document|material|chapter)|extract topics)/i;
const ASK_EXAMPLE = /(give (me )?an example|show (me )?an example|for example\??$|^example)/i;
const ASK_WEAK = /(what am i (weak|bad)|my weakest|weak (areas|topics)|where do i struggle|mistakes)/i;
const ASK_QUIZ = /(quiz me|test me|ask me (a )?question|practice questions)/i;

function conceptOf(query: string): string {
  return (
    (query.toLowerCase().match(/[a-z][a-z-]{3,}/g) ?? []).find((w) => !STOPWORDS.has(w)) ?? 'this topic'
  );
}

export interface TutorContext {
  materials: Material[];
  userName: string;
  weaknesses?: string[];
}

export function tutorReply(
  mode: TutorMode,
  query: string,
  context: TutorContext,
  history: ChatMessage[] = []
): { text: string; grounded: boolean } {
  const trimmed = query.trim();
  const concept = conceptOf(trimmed);
  const docCount = context.materials.length;

  // ── conversational intents (any mode) ────────────────────────────────────
  if (GREETING.test(trimmed) && trimmed.length < 40) {
    return {
      text: `Hey ${context.userName.split(' ')[0]}! 👋 ${docCount > 0
        ? `You have ${docCount} document(s) in context${context.materials[0] ? ` — starting with "${context.materials[0].title}"` : ''}. Ask me anything about them.`
        : 'Upload a PDF / DOCX / PPTX / TXT and I\'ll answer grounded in it.'}`,
      grounded: false,
    };
  }
  if (THANKS.test(trimmed) && trimmed.length < 40) {
    return { text: 'Anytime. Keep hunting those weak stats — the System rewards consistency. ⚔️', grounded: false };
  }
  if (ASK_HELP.test(trimmed)) {
    return {
      text: [
        'Here\'s what I can do:',
        '',
        '• 📄 Answer questions grounded in your uploaded documents',
        '• 📖 Explain mode — step-by-step breakdowns',
        '• 💡 Hints mode — nudges without spoiling the answer',
        '• 🏛️ Socratic mode — I question, you reason',
        '• ⚔️ Quiz Me mode — adaptive questions from your documents',
        '• 🗓️ Study Plan mode — a personalized revision plan',
        '• 🧩 "Summarize this document" / "list topics" / "give me an example"',
        '',
        docCount > 0 ? `I can currently see: ${context.materials.map((m) => `"${m.title}"`).join(', ')}.` : 'Upload a document to unlock grounded answers.',
      ].join('\n'),
      grounded: false,
    };
  }

  const found = retrieveFromMaterials(context.materials, trimmed);
  const grounded = found !== null && found.sentences.length > 0;

  if (ASK_SUMMARY.test(trimmed)) {
    if (context.materials.length === 0) {
      return { text: 'Upload a document first (PDF / DOCX / PPTX / TXT) and I\'ll summarize it for you.', grounded: false };
    }
    const primary = context.materials[0];
    // extractive summary: the opening sentence of each paragraph captures the flow
    const paras = primary.content
      .split(/\n\s*\n/)
      .map((p) => sentences(p)[0])
      .filter(Boolean)
      .slice(0, 4);
    const picked = paras.length >= 2 ? paras : sentences(primary.content).slice(0, 3);
    const more = context.materials.length > 1 ? `\n\n(You also have ${context.materials.length - 1} more document(s) in context — switch the class selector to focus them.)` : '';
    return {
      text: `Summary of "${primary.title}":\n\n${picked.map((s, i) => `${i + 1}. ${s}`).join('\n\n')}${more}\n\nWant me to turn any of these into practice questions?`,
      grounded: true,
    };
  }

  if (ASK_TOPICS.test(trimmed)) {
    const topicLines = context.materials.map((m) => {
      const topics = m.topics.length > 0 ? m.topics : extractTopics(m.content, 6);
      return `• "${m.title}": ${topics.join(', ') || 'no clear topics found'}`;
    });
    return {
      text: topicLines.length > 0
        ? `Topics I extracted from your documents:\n\n${topicLines.join('\n')}\n\nSay "quiz me on <topic>" in ⚔️ Quiz Me mode to practice one.`
        : 'Upload a document first and I\'ll extract its topics for you.',
      grounded: topicLines.length > 0,
    };
  }

  if (ASK_WEAK.test(trimmed)) {
    if (context.weaknesses && context.weaknesses.length > 0) {
      return {
        text: `Based on your Mistake Center and mastery records, your current weak spots are:\n\n${context.weaknesses.map((w) => `⚠️ ${w}`).join('\n')}\n\nSwitch to ⚔️ Quiz Me mode and ask me to drill one of these — I'll target exactly that.`,
        grounded: false,
      };
    }
    return { text: 'No weaknesses recorded yet — take a class quiz or assessment first, and I\'ll track what trips you up.', grounded: false };
  }

  if (ASK_QUIZ.test(trimmed) && mode !== 'QUIZ_ME') {
    return {
      text: 'Switch to ⚔️ Quiz Me mode (the mode buttons above) and I\'ll fire adaptive questions from your documents — or click the "Quiz" button on any document chip for a full quiz.',
      grounded: false,
    };
  }

  // follow-up intent: "example" / "more" / "why" referring to the previous turn
  const followUp = /^(example|more|why\??|elaborate|go on|continue|and\?|so\??)$/i.test(trimmed);
  const priorConcept = followUp
    ? [...history].reverse().find((m) => m.role === 'USER' && m.text.trim().length > 12)
    : undefined;

  if (ASK_EXAMPLE.test(trimmed) || (followUp && priorConcept)) {
    const anchor = followUp && priorConcept ? priorConcept.text : trimmed;
    const ex = retrieveFromMaterials(context.materials, `example ${anchor}`, 2);
    const exampleSent = ex?.sentences.find((s) => /(e\.g\.|example|for instance|such as)/i.test(s)) ?? ex?.sentences[0];
    if (exampleSent) {
      return {
        text: `From "${ex!.source}":\n\n"${exampleSent}"\n\nThat's the concrete case — now try stating the general rule it illustrates, in your own words.`,
        grounded: true,
      };
    }
    return {
      text: `Example for ${conceptOf(anchor)}: take the definition from your material, then pick one real situation from your own coursework and walk through it step by step. Upload or select a class document and I can pull the exact example your teacher expects.`,
      grounded: false,
    };
  }

  // ── mode-specific replies ────────────────────────────────────────────────

  if (mode === 'HINTS') {
    const hint = grounded
      ? `Re-read this part of "${found!.source}": "${found!.sentences[0].slice(0, 180)}…" — the key idea is hiding in there.`
      : `Think about what ${concept} is used for, and what problem it solves. Sketch one example before looking anything up.`;
    return { text: `💡 Hint: ${hint}\n\nTry it yourself first — tell me what you find and I'll confirm.`, grounded };
  }

  if (mode === 'SOCRATIC') {
    return {
      text: `Good question. Before I say anything: what do you already think ${concept} means? And what would happen if it didn't exist? Describe your reasoning, then I'll guide you further.`,
      grounded,
    };
  }

  if (mode === 'STUDY_PLAN') {
    const topicList = context.materials.flatMap((m) => (m.topics.length > 0 ? m.topics : extractTopics(m.content, 3))).slice(0, 4);
    const t = (i: number, fallback: string) => topicList[i] ?? fallback;
    return {
      text: `Here's a focused study plan${grounded && found ? ` based on "${found.source}"` : ''}:\n\n• Day 1–2: ${t(0, concept)} — read the relevant section, write a one-line summary in your own words.\n• Day 3: ${t(1, 'Review')} — attempt 5 practice questions on it.\n• Day 4: ${t(2, 'Apply')} — solve one applied problem without help, then check.\n• Day 5: ${t(3, 'Mixed')} — mini-quiz on all topics, then re-test your weakest.\n\nSpaced repetition beats cramming: re-visit Day 1 after one week. Tell me when you've done Day 1 and I'll adjust the plan.`,
      grounded,
    };
  }

  // NORMAL / EXPLAIN
  if (grounded && found) {
    const joined = found.sentences.map((s, i) => `${i + 1}. ${s}`).join('\n\n');
    if (mode === 'EXPLAIN') {
      return {
        text: `Let me break "${concept}" down, from "${found.source}":\n\n${joined}\n\nThe takeaway: ${concept} is best understood by connecting the points above. Now try re-explaining it to me in one sentence — that's how it sticks.`,
        grounded: true,
      };
    }
    return {
      text: `Based on "${found.source}":\n\n${joined}\n\nIn short: the material ties ${concept} to the points above. Want me to explain it step by step, give an example, or quiz you on it?`,
      grounded: true,
    };
  }
  return {
    text: `I couldn't find "${concept}" in your ${docCount > 0 ? 'uploaded materials' : 'materials (none uploaded yet)'} — so here's the general path: learn the definition, work one concrete example, then self-test. Upload a document or pick a class with materials, and I'll ground my answer in exactly what your teacher expects.`,
    grounded: false,
  };
}

/** generate a quiz question for QUIZ_ME mode from material */
export function tutorQuizQuestion(materials: Material[]): { question: GeneratedQuestion } | null {
  const m = materials[0];
  if (!m) return null;
  const topics = extractTopics(m.content, 3);
  const q = generateQuestionsFromMaterial(m, 1, topics);
  return q.length > 0 ? { question: q[0] } : null;
}

// ── built-in general quiz bank ─────────────────────────────────────────────
// Used by the tutor's QUIZ_ME mode when no document/class material is loaded,
// so students can always be quizzed on core AI-era competency concepts.
const GENERAL_BANK: Array<Omit<GeneratedQuestion, 'id' | 'materialId' | 'classId' | 'createdAt' | 'status' | 'source'>> = [
  {
    topic: 'AI Fundamentals',
    type: 'SINGLE_CHOICE',
    question: 'What is the key difference between supervised and unsupervised learning?',
    options: [
      'Supervised learning trains on labeled data; unsupervised learning finds patterns in unlabeled data',
      'Supervised learning needs no data; unsupervised learning needs labels',
      'There is no difference — they are two names for the same technique',
      'Supervised learning only works with images',
    ],
    correctAnswer: 0,
    explanation: 'Supervised learning maps inputs to known labels (classification/regression), while unsupervised learning discovers structure like clusters without labels.',
    difficulty: 1,
  },
  {
    topic: 'AI Fundamentals',
    type: 'TRUE_FALSE',
    question: 'A language model like ChatGPT stores a database of sentences and copies them when answering.',
    options: ['True', 'False'],
    correctAnswer: 1,
    explanation: 'False. LLMs learn statistical patterns over tokens during training and generate new text token by token — they do not retrieve and copy stored sentences.',
    difficulty: 2,
  },
  {
    topic: 'Prompt Engineering',
    type: 'SINGLE_CHOICE',
    question: 'Which prompt is most likely to get a structured, reliable answer from an LLM?',
    options: [
      '"do something about marketing please"',
      '"Act as a skeptical reviewer. List exactly 3 weaknesses of this plan as bullet points, each under 12 words."',
      '"?????"',
      'Sending the same vague request many times',
    ],
    correctAnswer: 1,
    explanation: 'Specific role, format and constraints (exact count, bullet points, length limit) reduce ambiguity and make output verifiable.',
    difficulty: 1,
  },
  {
    topic: 'Prompt Engineering',
    type: 'TRUE_FALSE',
    question: 'Giving an AI model a few examples of the task before asking your question (few-shot prompting) usually improves output quality.',
    options: ['True', 'False'],
    correctAnswer: 0,
    explanation: 'True. In-context examples anchor the model on the desired format, tone and level of detail.',
    difficulty: 1,
  },
  {
    topic: 'Critical Thinking',
    type: 'SINGLE_CHOICE',
    question: 'An AI tool confidently gives you a statistic with a precise number. What should you do before using it in your coursework?',
    options: [
      'Nothing — confidence means accuracy',
      'Verify it against at least one primary or authoritative source',
      'Change the number slightly so it looks like your own research',
      'Only use it if the number has decimals',
    ],
    correctAnswer: 1,
    explanation: 'LLMs can hallucinate plausible-sounding but false facts. Always cross-check important claims with authoritative sources and cite them.',
    difficulty: 1,
  },
  {
    topic: 'Critical Thinking',
    type: 'TRUE_FALSE',
    question: '"Hallucination" in AI means the model generates information that sounds plausible but is factually wrong or unsupported.',
    options: ['True', 'False'],
    correctAnswer: 0,
    explanation: 'True. Hallucination is a known LLM failure mode; it is why verification and source-checking are core AI literacy skills.',
    difficulty: 1,
  },
  {
    topic: 'Data Literacy',
    type: 'SINGLE_CHOICE',
    question: 'Why does the training data matter so much for an AI model?',
    options: [
      'It does not — the model reasons from first principles',
      'Bias, gaps and errors in training data propagate into the model\'s outputs',
      'Data only affects speed, not quality',
      'Models only train on manually verified facts',
    ],
    correctAnswer: 1,
    explanation: 'Models learn statistical regularities from their data. Biased or unrepresentative data produces biased predictions and blind spots.',
    difficulty: 2,
  },
  {
    topic: 'Data Literacy',
    type: 'SHORT_ANSWER',
    question: 'In your own words, explain what overfitting means in machine learning and one way to reduce it.',
    correctAnswer: 'overfitting memorizes training data noise generalization validation test split regularization cross-validation pruning more data early stopping',
    explanation: 'Overfitting: the model memorizes training data (including noise) and fails to generalize to new data. Fixes: validation/test splits, cross-validation, regularization, early stopping, more or cleaner data.',
    difficulty: 2,
  },
  {
    topic: 'Ethics & Society',
    type: 'SINGLE_CHOICE',
    question: 'A facial recognition system is 95% accurate overall but only 70% accurate on darker skin tones. What is the most accurate description?',
    options: [
      'It is fine because the average is high',
      'It has a fairness/bias problem — aggregate accuracy hides unequal error rates across groups',
      'It means the camera quality was low',
      'It proves the model was not trained on enough cats',
    ],
    correctAnswer: 1,
    explanation: 'Aggregate metrics can hide subgroup disparities. Fair AI evaluation reports per-group error rates, not just averages.',
    difficulty: 2,
  },
  {
    topic: 'Ethics & Society',
    type: 'TRUE_FALSE',
    question: 'If an AI system makes a harmful decision, responsibility can only ever lie with the user who ran it.',
    options: ['True', 'False'],
    correctAnswer: 1,
    explanation: 'False. Responsibility is shared across the chain: data collectors, model builders, deployers and users all play a role in outcomes.',
    difficulty: 2,
  },
  {
    topic: 'AI Tools & Workflow',
    type: 'SINGLE_CHOICE',
    question: 'Which is the strongest reason to prefer Retrieval-Augmented Generation (RAG) over a bare LLM for company Q&A?',
    options: [
      'RAG always makes answers longer',
      'RAG grounds answers in your own current documents, reducing hallucination',
      'RAG removes the need to read documents entirely',
      'RAG is always free',
    ],
    correctAnswer: 1,
    explanation: 'RAG retrieves relevant passages first and conditions generation on them, so answers cite real, up-to-date internal content instead of model memory.',
    difficulty: 3,
  },
  {
    topic: 'AI Tools & Workflow',
    type: 'SHORT_ANSWER',
    question: 'Describe one task where you would trust an AI tool with minimal review, and one task where you would demand human verification. Justify both.',
    correctAnswer: 'low risk draft brainstorm grammar formatting vs high stakes medical legal grades factual citations decisions verify human',
    explanation: 'Low-risk creative/drafting tasks tolerate errors and are easy to review. High-stakes tasks (medical, legal, grades, factual claims) can cause real harm if wrong, so human verification is mandatory.',
    difficulty: 3,
  },
  {
    topic: 'AI Fundamentals',
    type: 'SINGLE_CHOICE',
    question: 'What does the "temperature" setting of an LLM control?',
    options: [
      'The server\'s physical temperature',
      'The randomness of token selection — higher means more creative, lower more deterministic',
      'How many tokens the model can read',
      'The cost per request',
    ],
    correctAnswer: 1,
    explanation: 'Temperature scales the probability distribution at each generation step: low temperature repeats the most likely tokens, high temperature allows more variety.',
    difficulty: 2,
  },
  {
    topic: 'Critical Thinking',
    type: 'TRUE_FALSE',
    question: 'Chain-of-thought prompting — asking the model to reason step by step before answering — often improves accuracy on multi-step problems.',
    options: ['True', 'False'],
    correctAnswer: 0,
    explanation: 'True. Intermediate reasoning steps let the model allocate more computation to each step and make errors easier to spot.',
    difficulty: 2,
  },
];

/** pick a built-in general-knowledge question (avoiding recent repeats) */
export function generalQuizQuestion(recentQuestionTexts: string[]): GeneratedQuestion {
  const pool = GENERAL_BANK.filter((q) => !recentQuestionTexts.includes(q.question));
  const pick = (pool.length > 0 ? pool : GENERAL_BANK)[Math.floor(Math.random() * (pool.length > 0 ? pool.length : GENERAL_BANK.length))];
  return {
    ...pick,
    id: uid(),
    materialId: '__general__',
    classId: '__general__',
    status: 'ACCEPTED',
    source: 'AI',
    createdAt: new Date().toISOString(),
  };
}

export function shortAnswerScore(rubricHint: string, answer: string): number {
  const words = new Set((rubricHint.toLowerCase().match(/[a-z][a-z-]{2,}/g) ?? []).filter((w) => !STOPWORDS.has(w)));
  const hits = (answer.toLowerCase().match(/[a-z][a-z-]{2,}/g) ?? []).filter((w) => words.has(w)).length;
  const base = words.size === 0 ? 50 : Math.min(100, Math.round((hits / Math.max(4, words.size)) * 100));
  const len = answer.trim().split(/\s+/).length;
  return Math.min(100, base * (len < 4 ? 0.4 : len < 12 ? 0.75 : 1));
}

export function initMessages(mode: TutorMode): ChatMessage[] {
  return [{ role: 'AI', text: tutorOpener(mode), createdAt: new Date().toISOString() }];
}

// ── demo material (Operating Systems chapter) ──────────────────────────────
export const DEMO_MATERIAL = {
  title: 'Operating Systems — Chapter 3: Processes & CPU Scheduling',
  fileName: 'chapter-03-processes-scheduling.txt',
  fileType: 'text/plain',
  content: `A process is a program in execution. Each process has a Process Control Block (PCB) that stores its state, program counter, register values, and open files. The operating system switches the CPU between processes through context switching, which saves the state of one process and loads the state of another. Context switching is pure overhead because no useful work is done during the switch.

A process moves between five states: new, ready, running, waiting, and terminated. When a process requests I/O it moves from running to waiting. When the I/O completes it moves back to ready. A running process that uses up its time slice moves from running to ready. These transitions are managed by the process scheduler.

CPU scheduling decides which ready process gets the CPU next. First Come First Served (FCFS) is the simplest algorithm: processes run in arrival order. FCFS is easy to implement but suffers from the convoy effect, where short processes wait behind long ones. Shortest Job First (SJF) picks the process with the smallest next CPU burst. SJF is provably optimal for average waiting time, but it requires knowing burst lengths in advance, which is usually impossible.

Round Robin (RR) scheduling assigns each process a fixed time quantum, usually 10 to 100 milliseconds. When a process uses up its quantum it is preempted and moved to the back of the ready queue. Round Robin is designed for time sharing systems because it gives every process a fair turn. If the quantum is too small, context switching overhead dominates. If the quantum is too large, RR degenerates into FCFS. Priority scheduling assigns each process a priority number and always runs the highest priority process. Its main problem is starvation: low priority processes may wait indefinitely. Aging solves starvation by gradually increasing the priority of waiting processes.

A deadlock occurs when a set of processes are each waiting for a resource held by another process in the set. Four conditions must hold simultaneously: mutual exclusion, hold and wait, no preemption, and circular wait. If any one of these conditions is broken, deadlock cannot occur. Deadlock prevention breaks one of the four conditions by design. Deadlock avoidance uses the Banker's algorithm to check whether granting a request leaves the system in a safe state. Deadlock detection allows deadlocks to occur and then periodically checks for circular wait and recovers by aborting or preempting processes.

Turnaround time is the total time from submission to completion, including waiting time and execution time. Waiting time is the total time a process spends in the ready queue. Many students confuse these two metrics, but turnaround time always includes waiting time plus the actual CPU burst. Response time measures the time from submission until the first response is produced, which matters most for interactive systems.`,
};
