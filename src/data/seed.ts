// ── AI SkillQuest demo world seed ──────────────────────────────────────────
// Populates a rich, realistic multi-teacher, multi-class dataset on first
// launch (empty database only). All assessments are scored with the real
// engine functions so every number on screen is consistent with the
// adaptive/scoring logic.

import type {
  AchievementCode,
  AnswerRecord,
  Assessment,
  Assignment,
  AssignmentSubmission,
  ClassRoom,
  CompetencyCode,
  DialogueTurn,
  GeneratedQuestion,
  Material,
  Mistake,
  Subject,
  TopicMastery,
  TutorSession,
  User,
  UserRole,
} from '@/types';
import { COMPETENCIES, QUESTION_BANK, PRACTICAL_TASKS } from '@/data/content';
import { hashPassword, saveKey, store } from '@/lib/store';
import { computeScores, generateReport } from '@/services/aiServices';
import { confidenceOf, initialCompetencyState } from '@/services/adaptiveEngine';
import { DEMO_MATERIAL, extractTopics, generateQuestionsFromMaterial } from '@/services/contentAI';
import { classMembersSvc } from '@/services/platformService';

const SEED_FLAG = 'asq_seed_v4';
const PASS = hashPassword('demo123');

// deterministic PRNG so the demo world is stable across machines
function rng(seed: number) {
  let x = seed % 2147483647;
  if (x <= 0) x += 2147483646;
  return () => {
    x = (x * 16807) % 2147483647;
    return (x - 1) / 2147483646;
  };
}

const CODES = COMPETENCIES.map((c) => c.code) as CompetencyCode[];

function mkUser(
  id: string,
  name: string,
  email: string,
  role: UserRole,
  goal: string,
  bio: string,
  createdAt: string
): User {
  return { id, name, email, passwordHash: PASS, role, goal, bio, createdAt };
}

// ── users: 3 teachers + 20 students ────────────────────────────────────────
function buildUsers(): { users: User[]; students: User[] } {
  const teachers: User[] = [
    mkUser('u-teacher', 'Prof. LI WEI', 'teacher@skillquest.dev', 'TEACHER',
      'Teach operating systems and databases with AI literacy woven in',
      'Professor of Computer Science at Zhejiang Normal University. Runs the CS 2026 program and uses AI SkillQuest to track class mastery and assign AI-generated quests.',
      '2026-08-20T09:00:00.000Z'),
    mkUser('u-teacher2', 'Dr. WANG FANG', 'wang.fang@skillquest.dev', 'TEACHER',
      'Make machine learning fundamentals click for every student',
      'Lecturer in Artificial Intelligence. Teaches ML foundations and loves the dialogue assessment — it surfaces misconceptions that quizzes miss.',
      '2026-08-21T09:00:00.000Z'),
    mkUser('u-teacher3', 'Dr. OMAR HASSAN', 'omar.hassan@skillquest.dev', 'TEACHER',
      'Graduate engineers who can build real web systems',
      'Senior lecturer in Software Engineering. Uses the mistake center to turn his web engineering class errors into learning material.',
      '2026-08-22T09:00:00.000Z'),
    mkUser('u-teacher4', 'Prof. ZHANG MIN', 'zhang.min@skillquest.dev', 'TEACHER',
      'Turn raw data into decisions with solid statistics',
      'Professor of Data Science. Runs the analytics program and seeds every class with real-world datasets.',
      '2026-08-23T09:00:00.000Z'),
    mkUser('u-teacher5', 'Dr. SARAH JOHNSON', 'sarah.johnson@skillquest.dev', 'TEACHER',
      'Build AI that society can trust',
      'Researcher in responsible AI. Teaches bias, fairness and governance — and grades dialogue assessments herself.',
      '2026-08-24T09:00:00.000Z'),
    mkUser('u-teacher6', 'Prof. KIM JUNHO', 'kim.junho@skillquest.dev', 'TEACHER',
      'Train defenders who think like attackers',
      'Professor of Cybersecurity. Runs capture-the-flag drills and uses adaptive quests for fundamentals.',
      '2026-08-25T09:00:00.000Z'),
    mkUser('u-teacher7', 'Dr. AMAL IBRAHIM', 'amal.ibrahim@skillquest.dev', 'TEACHER',
      'Design AI interfaces people actually trust',
      'Lecturer in Human-Computer Interaction. Studies how students rely on — and over-trust — AI systems.',
      '2026-08-26T09:00:00.000Z'),
  ];

  const NEW_STUDENTS: [string, string, string, string][] = [
    // id, name, email slug, goal
    ['u-s01', 'ABDULLAH KHAN', 'abdullah.khan', 'Build secure systems that people can rely on'],
    ['u-s02', 'PRIYA SHARMA', 'priya.sharma', 'Turn data into stories that drive decisions'],
    ['u-s03', 'CHEN WEI', 'chen.wei', 'Master algorithms for competitive programming'],
    ['u-s04', 'FATMA ZAHRA', 'fatma.zahra', 'Deep learning for medical imaging'],
    ['u-s05', 'MOHAMED SALAH', 'mohamed.salah', 'Understand networks from packets to applications'],
    ['u-s06', 'JI WOO PARK', 'jiwoo.park', 'Design ethical recommender systems'],
    ['u-s07', 'LUCAS SILVA', 'lucas.silva', 'Ship cross-platform mobile apps'],
    ['u-s08', 'OLGA VOLKOVA', 'olga.volkova', 'Question what AI systems take for granted'],
    ['u-s09', 'DAVID KIM', 'david.kim', 'Make human-AI teams work better together'],
    ['u-s10', 'AISHA BELLO', 'aisha.bello', 'Protect users from real-world attacks'],
    ['u-s11', 'RAVI PATEL', 'ravi.patel', 'Analyze data like a statistician'],
    ['u-s12', 'NOUR ABDELAZIZ', 'nour.abdelaziz', 'Neural networks without the magic'],
    ['u-s13', 'TOM MUELLER', 'tom.mueller', 'Deploy reliable cloud services'],
    ['u-s14', 'SARA HUSSEIN', 'sara.hussein', 'Fairness metrics in real products'],
    ['u-s15', 'JAMES CARTER', 'james.carter', 'Network protocols from first principles'],
    ['u-s16', 'LAYLA MOHAMMED', 'layla.mohammed', 'Bias audits for hiring algorithms'],
    ['u-s17', 'VICTOR NGO', 'victor.ngo', 'Penetration testing fundamentals'],
    ['u-s18', 'EMMA WILSON', 'emma.wilson', 'Cloud-native application design'],
    ['u-s19', 'AHMED YOUSSEF', 'ahmed.youssef', 'Computer vision for agriculture'],
    ['u-s20', 'SOFIA MARINO', 'sofia.marino', 'Data pipelines that never break'],
    ['u-s21', 'RAJESH KUMAR', 'rajesh.kumar', 'Algorithmic thinking for interviews'],
    ['u-s22', 'HANA SUZUKI', 'hana.suzuki', 'Usable security for everyday users'],
    ['u-s23', 'OMAR FAROUK', 'omar.farouk', 'Statistics for machine learning'],
    ['u-s24', 'GRACE LIU', 'grace.liu', 'Full-stack product engineering'],
  ];

  const extraStudents: User[] = NEW_STUDENTS.map(([id, name, slug, goal], i) =>
    mkUser(id, name, `${slug}@skillquest.dev`, 'LEARNER', goal, '',
      `2026-09-0${(i % 5) + 3}T0${i % 9}:30:00.000Z`)
  );

  const students: User[] = [
    mkUser('u-mita', 'NUR MITA', 'nur.mita@skillquest.dev', 'LEARNER',
      'Become an AI power user before graduation',
      'Team leader of Akatsuki Coders. Learning to evaluate AI output critically.',
      '2026-08-26T10:00:00.000Z'),
    mkUser('u-therena', 'DEMO STUDENT TWO', 'student.two@skillquest.dev', 'LEARNER',
      'Master prompt engineering for design work',
      'Sample learner focused on front-end and creative AI tools.',
      '2026-08-26T10:05:00.000Z'),
    mkUser('u-aya', 'DEMO STUDENT THREE', 'student.three@skillquest.dev', 'LEARNER',
      'Learn to build with AI, not just use it',
      'Sample learner interested in question generation and AI tutoring.',
      '2026-08-26T10:10:00.000Z'),
    mkUser('u-rahman', 'RAHMAN AHMED', 'rahman.ahmed@skillquest.dev', 'LEARNER',
      'Ship a real project using AI assistants', '', '2026-08-27T08:00:00.000Z'),
    mkUser('u-fatima', 'FATIMA NOOR', 'fatima.noor@skillquest.dev', 'LEARNER',
      'Understand what AI can and cannot do', '', '2026-08-27T08:10:00.000Z'),
    mkUser('u-sokha', 'SOKHA CHAN', 'sokha.chan@skillquest.dev', 'LEARNER',
      'Use AI ethically in research work', '', '2026-08-27T08:20:00.000Z'),
    mkUser('u-daniel', 'DANIEL OKAFOR', 'daniel.okafor@skillquest.dev', 'LEARNER',
      'Catch up on AI basics this semester', '', '2026-08-28T09:00:00.000Z'),
    mkUser('u-mei', 'MEI LIN', 'mei.lin@skillquest.dev', 'LEARNER',
      'Reach Expert level in AI literacy', '', '2026-08-28T09:10:00.000Z'),
    mkUser('u-lina', 'LINA HADDAD', 'lina.haddad@skillquest.dev', 'LEARNER',
      'Blend design thinking with AI tools', '', '2026-08-29T08:00:00.000Z'),
    mkUser('u-pedro', 'PEDRO SANTOS', 'pedro.santos@skillquest.dev', 'LEARNER',
      'Build full-stack apps with AI pair-programming', '', '2026-08-29T08:10:00.000Z'),
    mkUser('u-amara', 'AMARA DIALLO', 'amara.diallo@skillquest.dev', 'LEARNER',
      'Prepare for a data science career', '', '2026-08-29T08:20:00.000Z'),
    mkUser('u-yuki', 'YUKI TANAKA', 'yuki.tanaka@skillquest.dev', 'LEARNER',
      'Study how recommendation systems work', '', '2026-08-30T09:00:00.000Z'),
    mkUser('u-ivan', 'IVAN PETROV', 'ivan.petrov@skillquest.dev', 'LEARNER',
      'Master system design interviews', '', '2026-08-30T09:10:00.000Z'),
    mkUser('u-zara', 'ZARA KHAN', 'zara.khan@skillquest.dev', 'LEARNER',
      'Write cleaner code with AI review', '', '2026-08-31T08:00:00.000Z'),
    mkUser('u-kofi', 'KOFI MENSAH', 'kofi.mensah@skillquest.dev', 'LEARNER',
      'Understand the math behind ML', '', '2026-08-31T08:10:00.000Z'),
    mkUser('u-elena', 'ELENA ROSSI', 'elena.rossi@skillquest.dev', 'LEARNER',
      'Localize AI products for global users', '', '2026-08-31T08:20:00.000Z'),
    mkUser('u-hassan', 'HASSAN ALI', 'hassan.ali@skillquest.dev', 'LEARNER',
      'Use ML responsibly in healthcare apps', '', '2026-09-01T09:00:00.000Z'),
    mkUser('u-grace', 'GRACE KIM', 'grace.kim@skillquest.dev', 'LEARNER',
      'Turn ideas into working prototypes fast', '', '2026-09-01T09:10:00.000Z'),
    mkUser('u-tunde', 'TUNDE ADEYEMI', 'tunde.adeyemi@skillquest.dev', 'LEARNER',
      'Automate boring tasks with AI scripts', '', '2026-09-02T08:00:00.000Z'),
    mkUser('u-nina', 'NINA IVANOVA', 'nina.ivanova@skillquest.dev', 'LEARNER',
      'Analyze big data with confidence', '', '2026-09-02T08:10:00.000Z'),
  ];

  return { users: [...teachers, ...students, ...extraStudents], students: [...students, ...extraStudents] };
}

// ── assessments ────────────────────────────────────────────────────────────
function buildAssessment(
  userId: string,
  startISO: string,
  finals: Record<CompetencyCode, number>,
  seed: number
): Assessment {
  const rand = rng(seed);
  const start = new Date(startISO).getTime();
  const state = initialCompetencyState();
  const answers: AnswerRecord[] = [];
  const askedIds: string[] = [];

  let i = 0;
  for (const code of CODES) {
    const final = finals[code];
    const st = state[code];
    st.estimate = final;
    st.difficulty = (final >= 75 ? 3 : final >= 50 ? 2 : 1) as 1 | 2 | 3;
    st.asked = 3 + Math.floor(rand() * 2); // 3-4 per competency ≈ 20 total
    st.correct = Math.round((st.asked * final) / 100);
    st.maxScore = st.asked * 100;
    st.totalScore = Math.round((st.maxScore * final) / 100);

    const pool = QUESTION_BANK.filter((q) => q.competency === code && q.active);
    for (const q of pool.slice(0, st.asked)) {
      const correct = rand() * 100 < final;
      askedIds.push(q.id);
      let userAnswer: AnswerRecord['userAnswer'];
      let aiScore: number;
      if (q.type === 'MULTIPLE_CHOICE') {
        userAnswer = correct ? [...(q.correctAnswer as number[])] : [0];
        aiScore = correct ? 100 : 0;
      } else if (q.type === 'OPEN_ENDED') {
        userAnswer = correct
          ? `A strong answer addressing ${(q.rubric ?? ['the key concepts']).slice(0, 3).join(', ')} with a concrete example.`
          : 'I am not sure, maybe it is just about computers.';
        aiScore = correct ? 85 : 35;
      } else {
        const n = q.options?.length ?? 2;
        userAnswer = correct ? q.correctAnswer : ((q.correctAnswer as number) + 1) % n;
        aiScore = correct ? 100 : 0;
      }
      answers.push({
        questionId: q.id,
        competency: code,
        difficultyAtSelection: q.difficulty,
        userAnswer,
        isCorrect: q.type === 'OPEN_ENDED' ? aiScore >= 60 : correct,
        aiScore,
        responseTimeMs: 6000 + Math.floor(rand() * 18000),
        answeredAt: new Date(start + (++i) * 45000).toISOString(),
      });
    }
  }

  // dialogue phase on the two weakest competencies
  const sorted = [...CODES].sort((a, b) => finals[a] - finals[b]);
  const targets = sorted.slice(0, 2);
  const dialogues = targets.map((code) => {
    const score = finals[code];
    const turns: DialogueTurn[] = [
      { role: 'AI', text: `Let's explore ${COMPETENCIES.find((c) => c.code === code)!.name}. First: in your own words, why does this skill matter when you use AI tools daily?` },
      { role: 'USER', text: score >= 60
        ? 'It matters because the tool is only as good as how I direct and check it — I need to know when output is reliable.'
        : 'I think it is useful but I have not really thought about it in detail before.', score },
      { role: 'AI', text: 'Good. Now a harder one: give me a concrete situation where a weakness here would cause a real problem.' },
      { role: 'USER', text: score >= 60
        ? 'If I trust a generated summary for a decision without checking sources, one hallucinated fact could mislead the whole team.'
        : 'Maybe if the AI gives a wrong answer and I do not notice it.', score },
    ];
    return { competency: code, score, turns };
  });

  // practical phase on the single weakest competency
  const weakest = sorted[0];
  const task = PRACTICAL_TASKS.find((t) => t.competency === weakest) ?? PRACTICAL_TASKS[0];
  const pScore = finals[weakest];
  const practical = {
    taskId: task.id,
    competency: weakest,
    submission: pScore >= 60
      ? `Step by step: 1) ${task.expectedElements[0] ?? 'clarify the goal'}; 2) ${task.expectedElements[1] ?? 'apply the concept'}; 3) verify the result against a trusted source. I chose this approach because ${task.expectedElements[2] ?? 'it reduces risk'} and documented each decision.`
      : 'I tried to answer the task but I am not confident about the expected format or steps.',
    aiScore: pScore,
    feedback: pScore >= 80
      ? 'Excellent practical work — structured, complete and self-verified.'
      : pScore >= 50
        ? 'Solid foundation — the core idea is there; add more structure and verification steps.'
        : 'Needs more depth — revisit the instructions and address each expected element explicitly.',
    strengths: pScore >= 50 ? [`Addressed: ${task.expectedElements[0] ?? 'core concept'}`] : [],
    weaknesses: [`Missing depth on: ${(task.expectedElements[1] ?? 'details')}`],
  };

  const objective = {} as Record<CompetencyCode, number>;
  const dialogueScores: Partial<Record<CompetencyCode, number>> = {};
  for (const c of CODES) objective[c] = finals[c];
  for (const d of dialogues) dialogueScores[d.competency] = d.score;

  const scores = computeScores({
    objective,
    dialogue: dialogueScores,
    practical: { [weakest]: pScore },
  });
  for (const c of CODES) scores.perCompetency[c].confidence = confidenceOf(state[c]);

  const evidence = `${answers.length} adaptive questions, ${dialogues.length} dialogue assessment(s), 1 practical task`;

  return {
    id: `as-${userId}-${startISO.slice(0, 10)}`,
    userId,
    status: 'COMPLETED',
    startedAt: startISO,
    completedAt: new Date(start + 25 * 60000).toISOString(),
    competencyState: state,
    askedQuestionIds: askedIds,
    answers,
    minQuestions: 18,
    maxQuestions: 30,
    confidenceThreshold: 85,
    dialogues,
    practical,
    scores,
    report: generateReport(scores, evidence),
  };
}

const flat = (v: number) =>
  Object.fromEntries(CODES.map((c) => [c, v])) as Record<CompetencyCode, number>;
const shaped = (ai: number, pr: number, to: number, ev: number, co: number, et: number) =>
  ({ AI_BASIC: ai, PROMPT: pr, TOOLS: to, EVALUATION: ev, COLLAB: co, ETHICS: et });

function buildAssessments(): Assessment[] {
  const defs: [string, string, Record<CompetencyCode, number>, number][] = [
    // NUR MITA — the growth story 42 → 57 → 72
    ['u-mita', '2026-09-01T09:00:00.000Z', flat(42), 11],
    ['u-mita', '2026-09-15T09:00:00.000Z', flat(57), 12],
    ['u-mita', '2026-09-29T09:00:00.000Z', shaped(76, 72, 82, 66, 70, 66), 13],
    // original OS class
    ['u-therena', '2026-09-22T10:00:00.000Z', shaped(70, 62, 68, 60, 72, 64), 14],
    ['u-aya', '2026-09-24T10:00:00.000Z', shaped(82, 76, 84, 72, 80, 80), 15],
    ['u-rahman', '2026-09-20T10:00:00.000Z', shaped(88, 82, 90, 80, 84, 86), 16],
    ['u-fatima', '2026-09-21T10:00:00.000Z', shaped(72, 64, 70, 62, 74, 66), 17],
    ['u-sokha', '2026-09-23T10:00:00.000Z', shaped(78, 70, 76, 68, 78, 74), 18],
    ['u-daniel', '2026-09-25T10:00:00.000Z', shaped(62, 54, 60, 52, 64, 56), 19],
    ['u-mei', '2026-09-26T10:00:00.000Z', shaped(94, 88, 92, 88, 92, 92), 20],
    // databases class
    ['u-lina', '2026-10-02T10:00:00.000Z', shaped(74, 70, 72, 66, 76, 70), 21],
    ['u-pedro', '2026-10-03T10:00:00.000Z', shaped(80, 76, 84, 74, 78, 76), 22],
    ['u-amara', '2026-10-04T10:00:00.000Z', shaped(86, 80, 84, 78, 82, 84), 23],
    ['u-yuki', '2026-10-05T10:00:00.000Z', shaped(68, 62, 70, 60, 72, 66), 24],
    ['u-ivan', '2026-10-06T10:00:00.000Z', shaped(78, 74, 80, 72, 76, 74), 25],
    ['u-zara', '2026-10-07T10:00:00.000Z', shaped(84, 78, 82, 76, 80, 78), 26],
    // ML class
    ['u-hassan', '2026-10-08T10:00:00.000Z', shaped(72, 66, 70, 64, 74, 70), 27],
    ['u-grace', '2026-10-09T10:00:00.000Z', shaped(76, 72, 78, 68, 74, 72), 28],
    ['u-tunde', '2026-10-09T11:00:00.000Z', shaped(60, 56, 62, 52, 64, 58), 29],
    ['u-nina', '2026-10-10T10:00:00.000Z', shaped(88, 84, 86, 80, 84, 82), 30],
    // second rounds — the platform is in active use
    ['u-rahman', '2026-10-12T10:00:00.000Z', shaped(90, 86, 92, 84, 86, 88), 31],
    ['u-mei', '2026-10-13T10:00:00.000Z', shaped(96, 90, 94, 90, 94, 94), 32],
    ['u-daniel', '2026-10-14T10:00:00.000Z', shaped(68, 62, 66, 58, 70, 62), 33],
    ['u-aya', '2026-10-15T10:00:00.000Z', shaped(86, 80, 86, 78, 82, 82), 34],
    ['u-elena', '2026-10-10T11:00:00.000Z', shaped(82, 78, 80, 74, 80, 76), 35],
    ['u-kofi', '2026-10-11T10:00:00.000Z', shaped(70, 64, 72, 62, 70, 68), 36],
  ];
  // the 24 newer students each get one generated assessment (mid-October)
  const NEW_STUDENT_IDS = [
    'u-s01', 'u-s02', 'u-s03', 'u-s04', 'u-s05', 'u-s06', 'u-s07', 'u-s08',
    'u-s09', 'u-s10', 'u-s11', 'u-s12', 'u-s13', 'u-s14', 'u-s15', 'u-s16',
    'u-s17', 'u-s18', 'u-s19', 'u-s20', 'u-s21', 'u-s22', 'u-s23', 'u-s24',
  ];
  NEW_STUDENT_IDS.forEach((sid, i) => {
    const rand = rng(4000 + i);
    const base = 55 + Math.floor(rand() * 35); // 55–89 overall level
    const finals = shaped(
      Math.min(98, base + Math.floor(rand() * 14) - 4),
      Math.min(98, base + Math.floor(rand() * 14) - 4),
      Math.min(98, base + Math.floor(rand() * 14) - 4),
      Math.min(98, base - Math.floor(rand() * 16)),
      Math.min(98, base + Math.floor(rand() * 10) - 2),
      Math.min(98, base - Math.floor(rand() * 12)),
    );
    const day = 13 + (i % 12);
    defs.push([sid, `2026-10-${String(day).padStart(2, '0')}T1${i % 6}:00:00.000Z`, finals, 4100 + i]);
  });
  return defs.map(([uid, date, finals, seed]) => buildAssessment(uid, date, finals, seed));
}

// ── chapter texts for the new classes ──────────────────────────────────────
const DB_CH5 = `The relational model organizes data into tables called relations. Each row is a tuple and each column is an attribute with a domain. A primary key uniquely identifies each row, and a foreign key references the primary key of another table, creating relationships between tables. Structured Query Language (SQL) is the standard language for defining and querying relational databases.

A SELECT statement retrieves data: you choose columns with SELECT, rows with WHERE, order them with ORDER BY and limit them with LIMIT. JOIN combines rows from two tables — INNER JOIN keeps only matches, LEFT JOIN keeps every left row even without a match. Aggregation functions COUNT, SUM, AVG, MAX and MIN summarize groups defined by GROUP BY. Indexes are separate lookup structures, usually B-trees, that dramatically speed up searches on frequently filtered columns, at the cost of slower writes and extra storage.

Normalization removes redundancy. First normal form requires atomic values. Second normal form removes partial dependencies; third normal form removes transitive dependencies. A schema in 3NF avoids update anomalies: when a fact changes you update it in exactly one place. In practice, denormalization is sometimes applied deliberately on read-heavy systems to trade storage for query speed.`;

const DB_CH6 = `A transaction is a sequence of operations treated as a single logical unit of work. The ACID properties guarantee reliability: Atomicity means all operations commit or none do — a failed transfer must not debit the sender without crediting the receiver. Consistency means every transaction moves the database from one valid state to another. Isolation means concurrent transactions do not interfere, and Durability means committed changes survive crashes.

Concurrency control manages simultaneous transactions. Lock-based protocols grant exclusive or shared locks on data items; two-phase locking (growing then shrinking) guarantees serializability but risks deadlock. Timestamp ordering assigns each transaction a timestamp and enforces an equivalent serial order. MVCC, used by PostgreSQL, keeps multiple versions of a row so readers never block writers.

The system keeps a log of every change. Write-ahead logging records updates to disk before the data pages themselves, so after a crash the database can redo committed work and undo uncommitted work. Checkpoints truncate how far recovery must scan. A schedule is serializable if its effect equals some serial execution; conflict serializability is checked with a precedence graph — a cycle means the schedule is not serializable.`;

const ML_CH2 = `Supervised learning learns a mapping from inputs to known labels. Classification predicts discrete categories — spam or not spam — while regression predicts continuous values like house prices. The learner adjusts its internal parameters to minimize a loss function that penalizes wrong predictions.

Linear regression fits a weighted sum of features plus a bias and is trained with gradient descent: compute the gradient of the loss, then step the parameters opposite to it. The learning rate controls step size — too large diverges, too small crawls. Logistic regression squashes a linear score through the sigmoid to output a probability for binary classification.

Overfitting happens when a model memorizes training noise instead of learning the pattern. It shows high training accuracy but poor test accuracy. Regularization — L1 or L2 penalties on large weights — discourages complexity. A decision tree splits data on the feature that best separates the classes, measured by entropy or Gini impurity. Random forests train many trees on random subsets and vote, which reduces variance and usually beats a single tree. Always evaluate on a held-out test set the model never saw during training.`;

const ML_CH4 = `A neural network stacks layers of simple units. Each unit computes a weighted sum of its inputs, adds a bias, and applies a non-linear activation such as ReLU, which is zero for negative inputs and linear for positive ones. Without non-linearities, a deep stack of layers would collapse into a single linear transform.

Training uses backpropagation: the loss is propagated backward through the network with the chain rule, giving every weight a gradient. An optimizer such as stochastic gradient descent or Adam updates the weights. Convolutional neural networks share weights across small filters that slide over images, learning local patterns like edges and textures. Recurrent neural networks maintain a hidden state across sequence steps, suiting text and time series.

Practical training needs care: normalize inputs, watch for vanishing or exploding gradients, and stop early when validation loss rises. Dropout randomly disables units during training to prevent co-adaptation. The universal approximation theorem says a wide enough single hidden layer can represent any continuous function — yet depth makes learning hierarchical features far more efficient in practice.`;

const WEB_CH3 = `HTTP is the protocol of the web: a client sends a request — method, path, headers and optional body — and the server replies with a status line, headers and a body. Methods express intent: GET reads, POST creates, PUT replaces, PATCH modifies, DELETE removes. Status codes group outcomes: 2xx success, 3xx redirects, 4xx client errors like the famous 404, and 5xx server errors.

REST is an architectural style for APIs built on resources identified by URLs. A well-designed API uses nouns for resources, plural names, and lets HTTP methods carry the verbs: GET /users lists users, GET /users/42 reads one, POST /users creates one. JSON is the default exchange format. Statelessness means every request carries everything the server needs — no server-side session memory — which makes APIs scalable and cacheable.

Versioning protects clients from breaking changes: put a version in the path or a header. Pagination, filtering and sorting keep list endpoints fast. Status codes should be precise — 201 for created with a Location header, 204 for a successful empty response, 409 for conflicts, 422 for validation errors. Good APIs document themselves with examples and return consistent error shapes that include a machine-readable code and a human-readable message.`;

const WEB_CH5 = `React builds interfaces from components — functions that return a description of the UI from their props and state. When state changes, React re-renders and reconciles the minimal set of real DOM updates. JSX mixes markup with JavaScript expressions, letting lists be mapped to elements and conditions rendered inline.

Hooks give function components lifecycle abilities. useState stores local state; useEffect runs side effects like data fetching and subscriptions. Custom hooks extract reusable stateful logic — a useFetch hook can centralize loading, error and data handling. Lists need stable keys so React can match old and new elements; array indices as keys cause subtle bugs when items reorder.

Lifting state up shares data between siblings through their common parent, while context avoids prop drilling for genuinely global values like the current user or theme. For larger apps, a store with explicit actions and reducers makes state changes predictable and testable. Performance tricks include memoizing expensive computations with useMemo, skipping re-renders with React.memo, and code-splitting routes with lazy so each page ships only the JavaScript it needs.`;

// ── chapter texts for the newer classes ────────────────────────────────────

const ALGO_CH2 = `Algorithm analysis measures how running time grows with input size using Big-O notation. Constant time O(1) does not depend on input; logarithmic O(log n) halves the problem each step; linear O(n) visits every element once; O(n log n) appears in efficient sorts like merge sort; quadratic O(n²) compares pairs and becomes slow quickly.

Sorting is the classic algorithm problem. Merge sort divides the array in half, sorts each half recursively and merges the sorted halves in linear time, giving O(n log n) worst case. Quick sort picks a pivot, partitions smaller elements left and larger right, then recurses — average O(n log n) but O(n²) on bad pivots, which randomization avoids. Heap sort builds a binary heap and repeatedly extracts the maximum, guaranteeing O(n log n) with no extra memory.

Binary search finds an element in a sorted array by halving the interval each comparison — O(log n). It requires sorted data, which is why databases build B-tree indexes. A hash table offers O(1) average lookup by mapping keys through a hash function to buckets, though collisions require chaining or open addressing and worst case degrades to O(n).`;

const NET_CH3 = `The transport layer delivers data between processes on different hosts. TCP provides reliable, ordered, connection-oriented delivery: a three-way handshake — SYN, SYN-ACK, ACK — establishes state before any data flows. Every byte is numbered with a sequence number, and the receiver acknowledges cumulative data. Retransmission timers recover lost segments; duplicate ACKs trigger fast retransmit.

Flow control prevents a fast sender from overwhelming a slow receiver. The receiver advertises a window size in every ACK, and the sender may not have more unacknowledged bytes than that window. Congestion control protects the network itself: TCP starts with a small congestion window, grows it exponentially during slow start, switches to linear growth in congestion avoidance, and halves it on packet loss — the additive increase, multiplicative decrease principle.

UDP by contrast is connectionless: no handshake, no ordering, no retransmission. It suits live video, DNS queries and online games where a late packet is worse than a missing one. The ephemeral port mechanism lets a client distinguish many concurrent connections to the same server port. NAT translates private addresses to public ones, rewriting these port numbers so many hosts can share one public IP.`;

const DL_CH5 = `Convolutional neural networks exploit spatial structure in images. A convolution layer slides small learnable filters across the input, producing feature maps that respond to local patterns like edges. Sharing weights across positions makes CNNs far more parameter-efficient than fully connected layers. Pooling layers downsample feature maps, adding tolerance to small translations. Deeper stacks learn hierarchical features: edges, then textures, then parts, then whole objects.

Recurrent neural networks process sequences by maintaining a hidden state passed from step to step, making them natural for text and time series. LSTMs and GRUs add gating mechanisms that let the state preserve information across hundreds of steps, solving the vanishing gradient problem of plain RNNs. The attention mechanism goes further: instead of compressing everything into one state, the model scores how relevant each past position is to the current prediction and takes a weighted sum.

Transformers dropped recurrence entirely and rely purely on attention, training far faster in parallel. Transfer learning takes a model pre-trained on a huge corpus and fine-tunes it on a small labeled task — often beating models trained from scratch with a hundred times more data.`;

const SEC_CH2 = `Cryptography protects data in three ways: confidentiality through encryption, integrity through hashes and MACs, and authenticity through signatures. Symmetric ciphers like AES use one shared key for both directions, so key distribution is the hard part. AES operates on fixed 128-bit blocks with key sizes of 128, 192 or 256 bits, applying substitution and permutation rounds. For data longer than a block, modes like CBC chain blocks together while GCM adds authentication so tampering is detected.

Asymmetric cryptography uses a public key anyone can see and a private key kept secret. RSA builds on the difficulty of factoring large products of primes; elliptic curve variants achieve equivalent security with far smaller keys. Anyone can encrypt to your public key, but only you can decrypt. A signature reverses the roles: you sign with your private key and everyone verifies with the public one.

Hash functions like SHA-256 map arbitrary input to a fixed digest with no inverse. Passwords must never be stored encrypted or in plain text — they are stored as salted hashes using slow functions like bcrypt or Argon2, so leaked databases resist brute force. A single AES key encrypts a hard drive; a certificate authority's signature vouches that a public key truly belongs to a website, which is what makes HTTPS scalable.`;

const DS_CH1 = `Data science turns raw records into decisions. The pipeline runs: collect, clean, explore, model, communicate. Most real effort goes into cleaning — handling missing values, fixing types, removing duplicates — because models amplify whatever bias the data carries.

Exploratory analysis asks what the data actually looks like before any model. Summary statistics — mean, median, standard deviation — compress a column into a few numbers, but visualizations catch what they hide: skew, outliers and multimodal distributions. A median far below the mean signals a long tail of extreme values. Correlation between two variables does not imply causation; confounding variables can create apparent links that vanish when controlled.

Feature engineering often matters more than model choice. Scaling numeric features puts them on comparable ranges so gradient-based models converge. Encoding categories as numbers — one-hot for few levels, embeddings or target encoding for many — lets models use them. Splitting data into train, validation and test sets before any modeling prevents leakage: the test set estimates performance on unseen data exactly once.

pandas provides the DataFrame, a table with labeled columns and vectorized operations. A single groupby-aggregation answers what the average is per category; merging frames mirrors the SQL joins every analyst needs daily.`;

const ETHICS_CH3 = `Machine learning systems learn the patterns in their training data — including its historical biases. A hiring model trained on a decade of a company's decisions will replicate whatever the company favored, encoding it as "objective" math. Fairness begins with auditing data: who is underrepresented, which labels proxy for protected attributes like zip codes standing in for race.

Fairness itself has competing mathematical definitions. Demographic parity asks that positive outcomes be equally distributed across groups; equalized odds asks that error rates be equal. These definitions are provably incompatible — satisfying both is impossible — so each deployment must choose explicitly, with stakeholders, which notion of fairness matters and why.

Explainability tools help auditors see inside models. Feature importance ranks which inputs drive predictions; SHAP values attribute a specific prediction to each feature. For high-stakes domains — credit, medicine, hiring — a model that cannot explain itself is often unusable regardless of accuracy. Privacy adds another layer: training data can leak through memorization, and regulations like GDPR grant people rights over automated decisions. Governance means documenting datasets, models and failure modes before deployment, then monitoring drift in production.`;

const HCI_CH4 = `Human-AI interaction design decides whether people use an AI system correctly or dangerously. The core problem is calibrated trust: users who over-trust automation accept wrong answers without checking, while users who under-trust ignore correct ones. Interface cues shape this — confidence indicators, source citations and uncertainty wording all change how carefully people verify.

Mental models matter most. Users imagine how a system works and predict its behavior accordingly. When the model is wrong — believing a chatbot searches the web when it only predicts text — failures surprise and erode trust. Designers should make capabilities and limits visible at the moment of use, not in a manual nobody reads.

Error handling separates good AI products from bad ones. When the system is wrong, the interface should make verification easy: show reasoning steps, link sources, offer alternatives. Ambiguous requests deserve clarification questions rather than confident guesses. Mixed-initiative design splits control — the AI drafts, the human decides — and keeps the human in the loop where stakes are high.

Evaluation goes beyond accuracy. Field studies measure whether users accomplish real tasks faster and with fewer errors, and whether they notice when the AI is wrong. A system that is 95% accurate but silently fails on the 5% users trust most can be worse than no system at all.`;

const MOB_CH2 = `Mobile and cloud engineering is the discipline of shipping software that runs on someone else's computers, reliably, at any scale. Cloud providers rent compute, storage and managed databases by the second. Virtual machines slice a physical server into isolated guests; containers go lighter, packaging an application with its dependencies and sharing the host kernel, which is why Docker images start in milliseconds instead of minutes.

The twelve-factor app defines the practices that make services deployable in the cloud: configuration lives in environment variables, processes are stateless so any instance can handle any request, and logs are treated as event streams. Statelessness enables horizontal scaling — add more instances behind a load balancer instead of buying a bigger machine. Health endpoints let orchestrators like Kubernetes restart failing containers automatically.

Serverless functions take this further: upload code, and the platform runs it per request, scaling to zero when idle and to thousands of instances under load — you pay only for actual execution time. The tradeoffs are cold-start latency, execution time limits and less control over the environment. Mobile apps talk to all of this through the same HTTPS and JSON APIs as web front ends, caching responses and retrying idempotently so flaky networks become invisible to users.`;

// ── subjects / classes / materials ─────────────────────────────────────────
function buildPlatform() {
  const subjects: Subject[] = [
    { id: 'sub-cs', name: 'Computer Science', description: 'Core CS topics: operating systems, databases, algorithms — taught with AI literacy woven in.', icon: '📘', createdBy: 'u-teacher', createdAt: '2026-08-25T09:00:00.000Z' },
    { id: 'sub-ai', name: 'Artificial Intelligence', description: 'ML foundations, neural networks and responsible AI practice.', icon: '🤖', createdBy: 'u-teacher2', createdAt: '2026-08-26T09:00:00.000Z' },
    { id: 'sub-se', name: 'Software Engineering', description: 'Web systems, APIs and modern front-end engineering.', icon: '🌐', createdBy: 'u-teacher3', createdAt: '2026-08-27T09:00:00.000Z' },
    { id: 'sub-ds', name: 'Data Science & Analytics', description: 'Statistics, data pipelines and decision science.', icon: '📊', createdBy: 'u-teacher4', createdAt: '2026-09-01T09:00:00.000Z' },
    { id: 'sub-eth', name: 'AI Ethics & Society', description: 'Bias, fairness, explainability and AI governance.', icon: '⚖️', createdBy: 'u-teacher5', createdAt: '2026-09-02T09:00:00.000Z' },
    { id: 'sub-sec', name: 'Cybersecurity', description: 'Applied cryptography, network defense and secure systems.', icon: '🛡️', createdBy: 'u-teacher6', createdAt: '2026-09-03T09:00:00.000Z' },
    { id: 'sub-hci', name: 'Human-Centered Computing', description: 'Interaction design for AI systems and mixed-initiative workflows.', icon: '🧠', createdBy: 'u-teacher7', createdAt: '2026-09-04T09:00:00.000Z' },
  ];

  const classes: ClassRoom[] = [
    { id: 'cls-os', subjectId: 'sub-cs', teacherId: 'u-teacher', name: 'CS 2026 · Operating Systems', description: 'Processes, CPU scheduling, memory management and deadlock — with AI-assisted quests.', joinCode: 'OS2026A', createdAt: '2026-08-25T09:05:00.000Z' },
    { id: 'cls-db', subjectId: 'sub-cs', teacherId: 'u-teacher', name: 'CS 2026 · Databases', description: 'Relational model, SQL, transactions and concurrency control.', joinCode: 'DB2026B', createdAt: '2026-08-26T09:05:00.000Z' },
    { id: 'cls-ml', subjectId: 'sub-ai', teacherId: 'u-teacher2', name: 'AI 2026 · Machine Learning Foundations', description: 'Supervised learning, model evaluation and neural network basics.', joinCode: 'ML2026C', createdAt: '2026-08-27T09:05:00.000Z' },
    { id: 'cls-web', subjectId: 'sub-se', teacherId: 'u-teacher3', name: 'SE 2026 · Web Engineering', description: 'HTTP, REST API design and modern React front ends.', joinCode: 'WEB2026D', createdAt: '2026-08-28T09:05:00.000Z' },
    { id: 'cls-algo', subjectId: 'sub-cs', teacherId: 'u-teacher', name: 'CS 2026 · Algorithms & Data Structures', description: 'Complexity analysis, sorting, searching, hashing.', joinCode: 'ALGO26E', createdAt: '2026-09-05T09:05:00.000Z' },
    { id: 'cls-net', subjectId: 'sub-cs', teacherId: 'u-teacher', name: 'CS 2026 · Computer Networks', description: 'TCP, flow and congestion control, UDP and NAT.', joinCode: 'NET2026F', createdAt: '2026-09-06T09:05:00.000Z' },
    { id: 'cls-dl', subjectId: 'sub-ai', teacherId: 'u-teacher2', name: 'AI 2026 · Deep Learning', description: 'CNNs, sequence models, attention and transfer learning.', joinCode: 'DL2026G', createdAt: '2026-09-08T09:05:00.000Z' },
    { id: 'cls-sec', subjectId: 'sub-sec', teacherId: 'u-teacher6', name: 'SEC 2026 · Cybersecurity Fundamentals', description: 'Symmetric and asymmetric crypto, hashing, password storage.', joinCode: 'SEC2026H', createdAt: '2026-09-10T09:05:00.000Z' },
    { id: 'cls-ds', subjectId: 'sub-ds', teacherId: 'u-teacher4', name: 'DS 2026 · Data Science & Analytics', description: 'The data pipeline, exploratory analysis and feature engineering.', joinCode: 'DS2026I', createdAt: '2026-09-12T09:05:00.000Z' },
    { id: 'cls-eth', subjectId: 'sub-eth', teacherId: 'u-teacher5', name: 'AI 2026 · Ethics, Bias & Governance', description: 'Fairness definitions, explainability and AI regulation.', joinCode: 'ETH2026J', createdAt: '2026-09-14T09:05:00.000Z' },
    { id: 'cls-hci', subjectId: 'sub-hci', teacherId: 'u-teacher7', name: 'HCI 2026 · Human-AI Interaction', description: 'Calibrated trust, mental models, mixed-initiative design.', joinCode: 'HCI2026K', createdAt: '2026-09-16T09:05:00.000Z' },
    { id: 'cls-mob', subjectId: 'sub-se', teacherId: 'u-teacher3', name: 'SE 2026 · Mobile & Cloud Engineering', description: 'Containers, twelve-factor apps, serverless and edge APIs.', joinCode: 'MOB2026L', createdAt: '2026-09-18T09:05:00.000Z' },
  ];

  const mat = (id: string, classId: string, subjectId: string, title: string, fileName: string, content: string, createdAt: string): Material => ({
    id, classId, subjectId, title, fileName, fileType: 'text/plain',
    content, topics: extractTopics(content, 6), createdAt,
  });

  const materials: Material[] = [
    mat('mat-os-ch3', 'cls-os', 'sub-cs', DEMO_MATERIAL.title, DEMO_MATERIAL.fileName, DEMO_MATERIAL.content, '2026-09-01T08:00:00.000Z'),
    mat('mat-os-ch4', 'cls-os', 'sub-cs', 'Operating Systems — Chapter 4: Memory Management', 'chapter-04-memory-management.txt', MEMORY_CHAPTER_OS, '2026-10-05T08:00:00.000Z'),
    mat('mat-db-5', 'cls-db', 'sub-cs', 'Databases — Chapter 5: Relational Model & SQL', 'chapter-05-relational-sql.txt', DB_CH5, '2026-09-20T08:00:00.000Z'),
    mat('mat-db-6', 'cls-db', 'sub-cs', 'Databases — Chapter 6: Transactions & Concurrency', 'chapter-06-transactions.txt', DB_CH6, '2026-10-08T08:00:00.000Z'),
    mat('mat-ml-2', 'cls-ml', 'sub-ai', 'Machine Learning — Chapter 2: Supervised Learning', 'chapter-02-supervised.txt', ML_CH2, '2026-09-22T08:00:00.000Z'),
    mat('mat-ml-4', 'cls-ml', 'sub-ai', 'Machine Learning — Chapter 4: Neural Networks', 'chapter-04-neural.txt', ML_CH4, '2026-10-10T08:00:00.000Z'),
    mat('mat-web-3', 'cls-web', 'sub-se', 'Web Engineering — Chapter 3: HTTP & REST APIs', 'chapter-03-http-rest.txt', WEB_CH3, '2026-09-25T08:00:00.000Z'),
    mat('mat-web-5', 'cls-web', 'sub-se', 'Web Engineering — Chapter 5: React & Component Architecture', 'chapter-05-react.txt', WEB_CH5, '2026-10-12T08:00:00.000Z'),
    mat('mat-algo-2', 'cls-algo', 'sub-cs', 'Algorithms — Chapter 2: Complexity, Sorting & Hashing', 'chapter-02-complexity.txt', ALGO_CH2, '2026-09-10T08:00:00.000Z'),
    mat('mat-net-3', 'cls-net', 'sub-cs', 'Networks — Chapter 3: TCP, UDP & Congestion Control', 'chapter-03-tcp.txt', NET_CH3, '2026-09-12T08:00:00.000Z'),
    mat('mat-dl-5', 'cls-dl', 'sub-ai', 'Deep Learning — Chapter 5: CNNs, Attention & Transfer Learning', 'chapter-05-cnn-attention.txt', DL_CH5, '2026-09-20T08:00:00.000Z'),
    mat('mat-sec-2', 'cls-sec', 'sub-sec', 'Security — Chapter 2: Cryptography & Password Storage', 'chapter-02-crypto.txt', SEC_CH2, '2026-09-22T08:00:00.000Z'),
    mat('mat-ds-1', 'cls-ds', 'sub-ds', 'Data Science — Chapter 1: The Data Pipeline & Exploration', 'chapter-01-pipeline.txt', DS_CH1, '2026-09-24T08:00:00.000Z'),
    mat('mat-eth-3', 'cls-eth', 'sub-eth', 'AI Ethics — Chapter 3: Bias, Fairness & Explainability', 'chapter-03-bias-fairness.txt', ETHICS_CH3, '2026-09-26T08:00:00.000Z'),
    mat('mat-hci-4', 'cls-hci', 'sub-hci', 'HCI — Chapter 4: Calibrated Trust & Mixed-Initiative Design', 'chapter-04-trust.txt', HCI_CH4, '2026-09-28T08:00:00.000Z'),
    mat('mat-mob-2', 'cls-mob', 'sub-se', 'Mobile & Cloud — Chapter 2: Containers, Serverless & Scaling', 'chapter-02-containers.txt', MOB_CH2, '2026-09-30T08:00:00.000Z'),
  ];

  return { subjects, classes, materials };
}

const MEMORY_CHAPTER_OS = `Memory management is one of the core services of an operating system. The OS keeps track of every byte of memory and which process is using it. Main memory is a finite resource, so the OS must decide how to allocate it and how to reclaim it when processes terminate.

Contiguous memory allocation assigns each process one continuous block of RAM. It is simple but suffers from external fragmentation: free memory exists but is scattered in small holes. Compaction relocates processes to merge the holes, but it is expensive. Paging solves fragmentation by dividing physical memory into fixed-size frames and logical memory into same-size pages. A page table maps each page to a frame, so a process no longer needs contiguous physical memory.

Virtual memory goes further: only the pages a process is actively using need to be in RAM. The rest live on disk and are loaded on demand through demand paging. When a process references a page not in memory, a page fault occurs and the OS loads the page from disk. If no free frame exists, a page replacement algorithm chooses a victim page. LRU replaces the least recently used page and performs well but needs hardware support to track usage. The clock algorithm approximates LRU with a reference bit per page.

Thrashing happens when the system spends more time paging than executing. It occurs when the combined working set of running processes exceeds available memory. The OS can recover by reducing the degree of multiprogramming. Belady's anomaly shows that with some replacement algorithms like FIFO, more frames can paradoxically cause more page faults.`;

// ── class membership ───────────────────────────────────────────────────────
const MEMBERSHIPS: Record<string, string[]> = {
  'cls-os': ['u-mita', 'u-therena', 'u-aya', 'u-rahman', 'u-fatima', 'u-sokha', 'u-daniel', 'u-mei', 'u-s03', 'u-s05', 'u-s09', 'u-s15'],
  'cls-db': ['u-mita', 'u-therena', 'u-aya', 'u-rahman', 'u-lina', 'u-pedro', 'u-amara', 'u-yuki', 'u-ivan', 'u-zara', 'u-kofi', 'u-elena', 'u-s02', 'u-s10', 'u-s14', 'u-s19'],
  'cls-ml': ['u-mei', 'u-sokha', 'u-daniel', 'u-fatima', 'u-amara', 'u-yuki', 'u-hassan', 'u-grace', 'u-tunde', 'u-nina', 'u-s04', 'u-s12', 'u-s21'],
  'cls-web': ['u-pedro', 'u-lina', 'u-ivan', 'u-zara', 'u-kofi', 'u-elena', 'u-grace', 'u-tunde', 'u-nina', 'u-rahman', 'u-s07', 'u-s13', 'u-s24'],
  'cls-algo': ['u-rahman', 'u-daniel', 'u-kofi', 'u-s01', 'u-s03', 'u-s06', 'u-s11', 'u-s16', 'u-s17', 'u-s20', 'u-s22', 'u-s23'],
  'cls-net': ['u-mei', 'u-ivan', 'u-tunde', 'u-s05', 'u-s08', 'u-s09', 'u-s13', 'u-s15', 'u-s18', 'u-s21'],
  'cls-dl': ['u-mei', 'u-amara', 'u-yuki', 'u-nina', 'u-hassan', 'u-grace', 'u-s04', 'u-s12', 'u-s19', 'u-s24'],
  'cls-sec': ['u-pedro', 'u-ivan', 'u-zara', 'u-kofi', 'u-tunde', 'u-s01', 'u-s07', 'u-s10', 'u-s17', 'u-s22'],
  'cls-ds': ['u-fatima', 'u-sokha', 'u-amara', 'u-yuki', 'u-s02', 'u-s06', 'u-s11', 'u-s14', 'u-s20', 'u-s23'],
  'cls-eth': ['u-mita', 'u-therena', 'u-aya', 'u-lina', 'u-elena', 'u-s05', 'u-s08', 'u-s16', 'u-s18'],
  'cls-hci': ['u-lina', 'u-zara', 'u-elena', 'u-grace', 'u-nina', 'u-s06', 'u-s09', 'u-s15', 'u-s24'],
  'cls-mob': ['u-pedro', 'u-rahman', 'u-fatima', 'u-ivan', 'u-s03', 'u-s07', 'u-s13', 'u-s18', 'u-s21', 'u-s24'],
};

function buildMemberships() {
  let n = 0;
  const out: { id: string; classId: string; studentId: string; joinedAt: string }[] = [];
  for (const [classId, students] of Object.entries(MEMBERSHIPS)) {
    students.forEach((studentId, i) => {
      out.push({
        id: `mem-${++n}`, classId, studentId,
        joinedAt: `2026-09-${String(1 + (i % 9)).padStart(2, '0')}T1${i % 6}:00:00.000Z`,
      });
    });
  }
  return out;
}

// ── AI-generated questions per class ───────────────────────────────────────
function buildGenQuestions(): GeneratedQuestion[] {
  const out: GeneratedQuestion[] = [];
  let n = 0;
  const push = (
    classId: string, materialId: string, topic: string,
    type: GeneratedQuestion['type'], question: string,
    options: string[] | undefined, correctAnswer: number | string,
    explanation: string, difficulty: 1 | 2 | 3, status: GeneratedQuestion['status'],
    createdAt: string
  ) => out.push({
    id: `gq-${++n}`, materialId, classId, topic, type, question, options,
    correctAnswer, explanation, difficulty, status, source: 'AI', createdAt,
  });

  const os = ['Waiting Time', 'Ready Queue', 'Waiting Processes', 'Context Switching', 'Cpu Burst', 'Ready Process'];
  push('cls-os', 'mat-os-ch3', os[0], 'SINGLE_CHOICE', 'A process moves from RUNNING to WAITING when it…', ['requests I/O or an event', 'uses up its time slice', 'is created by the OS', 'finishes execution'], 0, 'Requesting I/O blocks the process until the operation completes.', 1, 'ACCEPTED', '2026-09-02T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[1], 'SINGLE_CHOICE', 'Context switching is considered overhead because…', ['the CPU does no useful user work during the switch', 'it requires extra memory', 'it slows down the hard disk', 'it deletes register values permanently'], 0, 'Saving and restoring state consumes CPU time without advancing any process.', 2, 'ACCEPTED', '2026-09-03T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[3], 'TRUE_FALSE', 'Round Robin degenerates into FCFS when the time quantum is very large.', undefined, 0, 'True — with a huge quantum, preemption almost never happens.', 2, 'ACCEPTED', '2026-09-04T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[4], 'SINGLE_CHOICE', 'Which scheduling algorithm is provably optimal for average waiting time?', ['Shortest Job First (SJF)', 'First Come First Served', 'Round Robin', 'Random scheduling'], 0, 'SJF always prefers the shortest next burst, minimizing average waiting time.', 2, 'ACCEPTED', '2026-09-05T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[2], 'SINGLE_CHOICE', 'Starvation in priority scheduling is solved by…', ['aging — gradually raising priority of waiting processes', 'lowering all priorities', 'using a longer time quantum', 'disabling interrupts'], 0, 'Aging guarantees every process eventually gets the CPU.', 2, 'ACCEPTED', '2026-09-06T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[5], 'TRUE_FALSE', 'Turnaround time includes both waiting time and execution time.', undefined, 0, 'True — turnaround = waiting + burst (plus I/O where applicable).', 1, 'PENDING', '2026-09-07T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[2], 'SINGLE_CHOICE', 'Which of the four conditions must hold for deadlock to be possible?', ['All of them simultaneously', 'Any single one', 'Only circular wait', 'Only mutual exclusion'], 0, 'Mutual exclusion, hold-and-wait, no preemption and circular wait must all hold.', 3, 'PENDING', '2026-09-08T10:00:00.000Z');
  push('cls-os', 'mat-os-ch3', os[0], 'SHORT_ANSWER', 'Explain the difference between a process and a thread in 2–3 sentences.', undefined, 'A process is a program in execution with its own address space; threads are lighter units of execution within a process that share its memory but have their own stack and registers.', 'Processes own resources; threads share the process address space and are cheaper to create and switch.', 3, 'PENDING', '2026-09-09T10:00:00.000Z');

  const db = ['Structured Query Language', 'Primary Key', 'Join', 'Aggregation', 'Normalization', 'Atomicity'];
  push('cls-db', 'mat-db-5', db[0], 'SINGLE_CHOICE', 'In SQL, which clause filters rows before grouping?', ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], 0, 'WHERE filters individual rows; HAVING filters groups after GROUP BY.', 1, 'ACCEPTED', '2026-09-21T10:00:00.000Z');
  push('cls-db', 'mat-db-5', db[3], 'SINGLE_CHOICE', 'Which JOIN keeps every row of the left table even without a match?', ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN', 'SELF JOIN'], 0, 'LEFT JOIN preserves unmatched left rows with NULLs on the right side.', 1, 'ACCEPTED', '2026-09-22T10:00:00.000Z');
  push('cls-db', 'mat-db-5', db[5], 'TRUE_FALSE', 'Atomicity means a transaction either fully commits or has no effect at all.', undefined, 0, 'True — partial transactions are rolled back.', 1, 'ACCEPTED', '2026-09-23T10:00:00.000Z');
  push('cls-db', 'mat-db-6', db[5], 'SINGLE_CHOICE', 'In two-phase locking, what guarantees serializability?', ['Growing then shrinking phases', 'Locking one row at a time', 'Using only shared locks', 'Avoiding all locks'], 0, '2PL acquires all locks before releasing any, producing serializable schedules.', 3, 'PENDING', '2026-09-24T10:00:00.000Z');
  push('cls-db', 'mat-db-6', db[4], 'SHORT_ANSWER', 'Why does 3NF prevent update anomalies?', undefined, 'Because non-key attributes depend only on the key, so every fact is stored in exactly one place.', '3NF removes transitive dependencies — one fact, one place.', 3, 'PENDING', '2026-09-25T10:00:00.000Z');

  const ml = ['Supervised Learning', 'Overfitting', 'Linear Regression', 'Regularization', 'Decision Tree', 'Gradient Descent'];
  push('cls-ml', 'mat-ml-2', ml[0], 'SINGLE_CHOICE', 'Which loss does linear regression typically minimize?', ['Mean squared error', 'Cross-entropy', 'Hinge loss', 'KL divergence'], 0, 'Least squares — the mean of squared residuals.', 1, 'ACCEPTED', '2026-09-23T09:00:00.000Z');
  push('cls-ml', 'mat-ml-2', ml[1], 'TRUE_FALSE', 'High training accuracy with poor test accuracy indicates overfitting.', undefined, 0, 'True — the model memorized noise instead of the pattern.', 1, 'ACCEPTED', '2026-09-24T09:00:00.000Z');
  push('cls-ml', 'mat-ml-4', ml[2], 'SINGLE_CHOICE', 'Which activation does ReLU compute?', ['max(0, x)', '1 / (1 + e^-x)', 'tanh(x)', 'x²'], 0, 'ReLU outputs zero for negative inputs and passes positive inputs through.', 2, 'ACCEPTED', '2026-09-25T09:00:00.000Z');
  push('cls-ml', 'mat-ml-4', ml[3], 'SINGLE_CHOICE', 'Backpropagation uses which mathematical rule?', ['The chain rule', 'The product rule only', 'Bayes theorem', 'The Pythagorean theorem'], 0, 'Gradients flow backward through layers via the chain rule.', 2, 'PENDING', '2026-09-26T09:00:00.000Z');

  const web = ['Rest', 'Http Status', 'Json', 'Statelessness', 'Use State', 'Components'];
  push('cls-web', 'mat-web-3', web[1], 'SINGLE_CHOICE', 'Which HTTP status code means "resource not found"?', ['404', '200', '500', '301'], 0, '404 is the standard client-error code for a missing resource.', 1, 'ACCEPTED', '2026-09-26T11:00:00.000Z');
  push('cls-web', 'mat-web-3', web[3], 'TRUE_FALSE', 'In REST, every request must carry all information the server needs.', undefined, 0, 'True — statelessness is a core REST constraint.', 1, 'ACCEPTED', '2026-09-27T11:00:00.000Z');
  push('cls-web', 'mat-web-5', web[5], 'SINGLE_CHOICE', 'In React, what triggers a re-render of a component?', ['A state or prop change', 'Any variable change', 'A CSS change', 'Every second automatically'], 0, 'React re-renders when state or props change, then reconciles the DOM.', 1, 'ACCEPTED', '2026-09-28T11:00:00.000Z');
  push('cls-web', 'mat-web-5', web[4], 'SINGLE_CHOICE', 'Which hook memoizes an expensive computation?', ['useMemo', 'useEffect', 'useRef', 'useContext'], 0, 'useMemo caches a computed value until its dependencies change.', 2, 'PENDING', '2026-09-29T11:00:00.000Z');

  // newer classes: questions generated from the actual chapter texts by the
  // same generator the teacher UI uses — kept stable by seeding the PRNG
  const NEW_CLASS_MATERIALS: { classId: string; materialId: string; title: string; content: string }[] = [
    { classId: 'cls-algo', materialId: 'mat-algo-2', title: 'Algorithms — Chapter 2', content: ALGO_CH2 },
    { classId: 'cls-net', materialId: 'mat-net-3', title: 'Networks — Chapter 3', content: NET_CH3 },
    { classId: 'cls-dl', materialId: 'mat-dl-5', title: 'Deep Learning — Chapter 5', content: DL_CH5 },
    { classId: 'cls-sec', materialId: 'mat-sec-2', title: 'Security — Chapter 2', content: SEC_CH2 },
    { classId: 'cls-ds', materialId: 'mat-ds-1', title: 'Data Science — Chapter 1', content: DS_CH1 },
    { classId: 'cls-eth', materialId: 'mat-eth-3', title: 'AI Ethics — Chapter 3', content: ETHICS_CH3 },
    { classId: 'cls-hci', materialId: 'mat-hci-4', title: 'HCI — Chapter 4', content: HCI_CH4 },
    { classId: 'cls-mob', materialId: 'mat-mob-2', title: 'Mobile & Cloud — Chapter 2', content: MOB_CH2 },
  ];
  NEW_CLASS_MATERIALS.forEach((m, mi) => {
    const rand = rng(2000 + mi);
    const fakeMat = {
      id: m.materialId, classId: m.classId, subjectId: '', title: m.title,
      fileName: `${m.materialId}.txt`, fileType: 'text/plain',
      content: m.content, topics: extractTopics(m.content, 6),
      createdAt: '2026-09-15T08:00:00.000Z',
    };
    const gen = generateQuestionsFromMaterial(fakeMat, 5, fakeMat.topics);
    gen.forEach((q, qi) => {
      q.status = qi < 3 ? 'ACCEPTED' : 'PENDING';
      q.createdAt = `2026-10-${String(1 + mi).padStart(2, '0')}T${String(9 + qi).padStart(2, '0')}:00:00.000Z`;
      void rand;
      out.push(q);
    });
  });
  return out;
}

// ── assignments + submissions ──────────────────────────────────────────────
function buildAssignments(genQs: GeneratedQuestion[]) {
  const byClass = (classId: string) => genQs.filter((q) => q.classId === classId && q.status === 'ACCEPTED');

  const assignments: Assignment[] = [
    { id: 'asg-1', classId: 'cls-os', title: 'Quest 1 · Processes & Scheduling', description: 'Based on Chapter 3. Your weakest topic feeds the next quest.', questionIds: byClass('cls-os').slice(0, 4).map((q) => q.id), deadline: '2026-10-05T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-09-28T08:00:00.000Z' },
    { id: 'asg-2', classId: 'cls-os', title: 'Quest 2 · Memory Management', description: 'Chapter 4 — paging, virtual memory and page replacement.', questionIds: byClass('cls-os').slice(1, 5).map((q) => q.id), deadline: '2026-10-20T23:59:00.000Z', timeLimitMin: 25, createdAt: '2026-10-06T08:00:00.000Z' },
    { id: 'asg-db-1', classId: 'cls-db', title: 'Quest 1 · SQL Foundations', description: 'Chapter 5 — joins, aggregation and normalization basics.', questionIds: byClass('cls-db').slice(0, 3).map((q) => q.id), deadline: '2026-10-12T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-02T08:00:00.000Z' },
    { id: 'asg-db-2', classId: 'cls-db', title: 'Quest 2 · Transactions & ACID', description: 'Chapter 6 — concurrency control and recovery.', questionIds: byClass('cls-db').slice(1, 4).map((q) => q.id), deadline: '2026-10-25T23:59:00.000Z', timeLimitMin: 25, createdAt: '2026-10-13T08:00:00.000Z' },
    { id: 'asg-ml-1', classId: 'cls-ml', title: 'Quest 1 · Supervised Learning', description: 'Chapter 2 — regression, classification and overfitting.', questionIds: byClass('cls-ml').slice(0, 2).map((q) => q.id), deadline: '2026-10-08T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-01T08:00:00.000Z' },
    { id: 'asg-ml-2', classId: 'cls-ml', title: 'Quest 2 · Neural Networks', description: 'Chapter 4 — activations, backpropagation and training tricks.', questionIds: byClass('cls-ml').slice(1, 3).map((q) => q.id), deadline: '2026-10-22T23:59:00.000Z', timeLimitMin: 25, createdAt: '2026-10-14T08:00:00.000Z' },
    { id: 'asg-web-1', classId: 'cls-web', title: 'Quest 1 · HTTP & REST Design', description: 'Chapter 3 — methods, status codes and statelessness.', questionIds: byClass('cls-web').slice(0, 3).map((q) => q.id), deadline: '2026-10-24T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-15T08:00:00.000Z' },
    { id: 'asg-algo-1', classId: 'cls-algo', title: 'Quest 1 · Complexity & Sorting', description: 'Chapter 2 — Big-O, merge/quick sort, binary search and hashing.', questionIds: byClass('cls-algo').slice(0, 4).map((q) => q.id), deadline: '2026-10-26T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-09T08:00:00.000Z' },
    { id: 'asg-net-1', classId: 'cls-net', title: 'Quest 1 · TCP & Congestion Control', description: 'Chapter 3 — handshake, windows and AIMD.', questionIds: byClass('cls-net').slice(0, 3).map((q) => q.id), deadline: '2026-10-27T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-10T08:00:00.000Z' },
    { id: 'asg-dl-1', classId: 'cls-dl', title: 'Quest 1 · CNNs & Attention', description: 'Chapter 5 — convolutions, sequence models and transfer learning.', questionIds: byClass('cls-dl').slice(0, 3).map((q) => q.id), deadline: '2026-10-28T23:59:00.000Z', timeLimitMin: 25, createdAt: '2026-10-11T08:00:00.000Z' },
    { id: 'asg-sec-1', classId: 'cls-sec', title: 'Quest 1 · Crypto Foundations', description: 'Chapter 2 — symmetric vs asymmetric, hashing and password storage.', questionIds: byClass('cls-sec').slice(0, 3).map((q) => q.id), deadline: '2026-10-29T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-12T08:00:00.000Z' },
    { id: 'asg-ds-1', classId: 'cls-ds', title: 'Quest 1 · The Data Pipeline', description: 'Chapter 1 — cleaning, EDA and feature engineering.', questionIds: byClass('cls-ds').slice(0, 3).map((q) => q.id), deadline: '2026-10-29T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-13T08:00:00.000Z' },
    { id: 'asg-eth-1', classId: 'cls-eth', title: 'Quest 1 · Bias & Fairness', description: 'Chapter 3 — fairness definitions, SHAP and governance.', questionIds: byClass('cls-eth').slice(0, 3).map((q) => q.id), deadline: '2026-10-30T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-14T08:00:00.000Z' },
    { id: 'asg-hci-1', classId: 'cls-hci', title: 'Quest 1 · Trust & Mental Models', description: 'Chapter 4 — calibrated trust, error handling and evaluation.', questionIds: byClass('cls-hci').slice(0, 3).map((q) => q.id), deadline: '2026-10-30T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-15T08:00:00.000Z' },
    { id: 'asg-mob-1', classId: 'cls-mob', title: 'Quest 1 · Containers & Serverless', description: 'Chapter 2 — twelve-factor apps, scaling and cold starts.', questionIds: byClass('cls-mob').slice(0, 3).map((q) => q.id), deadline: '2026-10-31T23:59:00.000Z', timeLimitMin: 20, createdAt: '2026-10-16T08:00:00.000Z' },
  ];

  // who submitted which past assignment, with what score
  const graded: Record<string, [string, number][]> = {
    'asg-1': [
      ['u-mita', 84], ['u-therena', 76], ['u-aya', 88], ['u-rahman', 92],
      ['u-fatima', 72], ['u-sokha', 80], ['u-daniel', 60], ['u-mei', 96],
    ],
    'asg-db-1': [
      ['u-mita', 78], ['u-aya', 90], ['u-rahman', 85], ['u-lina', 74],
      ['u-pedro', 82], ['u-amara', 88], ['u-yuki', 68], ['u-ivan', 80],
    ],
    'asg-ml-1': [
      ['u-mei', 95], ['u-sokha', 82], ['u-daniel', 65], ['u-fatima', 75],
      ['u-hassan', 78], ['u-grace', 80], ['u-nina', 92],
    ],
  };

  const submissions: AssignmentSubmission[] = [];
  let n = 0;
  for (const [assignmentId, subs] of Object.entries(graded)) {
    const a = assignments.find((x) => x.id === assignmentId)!;
    subs.forEach(([studentId, target], idx) => {
      const rand = rng(500 + n);
      const answers = a.questionIds.map((qid) => {
        const correct = rand() * 100 < target + 8;
        const q = genQs.find((x) => x.id === qid)!;
        const ua: string | number | null =
          q.type === 'TRUE_FALSE' ? (correct ? (q.correctAnswer as number) : 1 - (q.correctAnswer as number))
          : q.type === 'SINGLE_CHOICE' ? (correct ? (q.correctAnswer as number) : (((q.correctAnswer as number) + 1) % (q.options?.length ?? 2)))
          : correct ? String(q.correctAnswer).slice(0, 60) : 'I could not explain this clearly.';
        return { questionId: qid, userAnswer: ua, isCorrect: correct };
      });
      const score = Math.round((answers.filter((x) => x.isCorrect).length / answers.length) * 100);
      submissions.push({
        id: `sub-${++n}`, assignmentId, studentId,
        classId: a.classId, answers, score,
        submittedAt: `2026-10-${String((idx % 8) + 2).padStart(2, '0')}T1${idx % 6}:30:00.000Z`,
      });
    });
  }

  // every other (assignment, class member) pair gets a generated submission so
  // rosters, gradebooks and analytics are full across all 12 classes
  const already = new Set(submissions.map((s) => `${s.assignmentId}:${s.studentId}`));
  for (const a of assignments) {
    const members = MEMBERSHIPS[a.classId] ?? [];
    members.forEach((studentId, mi) => {
      if (already.has(`${a.id}:${studentId}`)) return;
      const rand = rng(3000 + n);
      const level = 55 + Math.floor(rand() * 40); // 55–94 target
      const answers = a.questionIds.map((qid) => {
        const correct = rand() * 100 < level + 8;
        const q = genQs.find((x) => x.id === qid)!;
        const ua: string | number | null =
          q.type === 'TRUE_FALSE' ? (correct ? (q.correctAnswer as number) : 1 - (q.correctAnswer as number))
          : q.type === 'SINGLE_CHOICE' ? (correct ? (q.correctAnswer as number) : (((q.correctAnswer as number) + 1) % (q.options?.length ?? 2)))
          : correct ? String(q.correctAnswer).slice(0, 60) : 'I could not explain this clearly.';
        return { questionId: qid, userAnswer: ua, isCorrect: correct };
      });
      const score = Math.round((answers.filter((x) => x.isCorrect).length / Math.max(1, answers.length)) * 100);
      submissions.push({
        id: `sub-${++n}`, assignmentId: a.id, studentId,
        classId: a.classId, answers, score,
        submittedAt: `2026-10-${String((mi % 14) + 3).padStart(2, '0')}T${String(9 + (mi % 8)).padStart(2, '0')}:15:00.000Z`,
      });
    });
  }
  return { assignments, submissions };
}

// ── topic mastery per class ────────────────────────────────────────────────
function buildMastery(materials: Material[]): TopicMastery[] {
  const topicsOf = (materialId: string) =>
    materials.find((m) => m.id === materialId)?.topics ?? [];

  // target mastery per student (per topic index) — vivid highs and lows
  const plan: Record<string, { mat: string; targets: Record<string, number[]> }> = {
    'cls-os': {
      mat: 'mat-os-ch3',
      targets: {
        'u-mita': [90, 95, 75, 85, 80, 70], 'u-therena': [75, 80, 70, 65, 85, 78],
        'u-aya': [85, 88, 80, 75, 82, 84], 'u-rahman': [100, 100, 0, 100, 25, 33],
        'u-fatima': [70, 65, 60, 55, 25, 68], 'u-sokha': [80, 75, 78, 72, 76, 74],
        'u-daniel': [55, 50, 45, 33, 58, 52], 'u-mei': [95, 98, 92, 90, 94, 96],
      },
    },
    'cls-db': {
      mat: 'mat-db-5',
      targets: {
        'u-mita': [80, 85, 75, 70, 78, 82], 'u-therena': [72, 68, 75, 70, 74, 70],
        'u-aya': [88, 90, 85, 82, 86, 84], 'u-rahman': [92, 90, 88, 85, 90, 87],
        'u-lina': [70, 75, 68, 65, 72, 70], 'u-pedro': [82, 78, 85, 80, 79, 83],
        'u-amara': [90, 88, 92, 85, 89, 91], 'u-yuki': [65, 60, 68, 62, 66, 64],
        'u-ivan': [78, 74, 80, 76, 75, 79], 'u-zara': [84, 82, 86, 80, 83, 85],
        'u-kofi': [76, 72, 74, 70, 75, 73], 'u-elena': [81, 79, 83, 77, 82, 80],
      },
    },
    'cls-ml': {
      mat: 'mat-ml-2',
      targets: {
        'u-mei': [95, 92, 90, 94, 96, 93], 'u-sokha': [80, 76, 78, 82, 79, 81],
        'u-daniel': [60, 55, 58, 52, 62, 57], 'u-fatima': [72, 70, 68, 74, 71, 69],
        'u-amara': [88, 85, 90, 86, 87, 89], 'u-yuki': [75, 78, 72, 70, 76, 74],
        'u-hassan': [78, 80, 75, 77, 79, 76], 'u-grace': [82, 79, 84, 81, 80, 83],
        'u-tunde': [62, 58, 60, 64, 59, 61], 'u-nina': [92, 90, 94, 91, 93, 95],
      },
    },
    'cls-web': {
      mat: 'mat-web-3',
      targets: {
        'u-pedro': [86, 84, 88, 82, 85, 87], 'u-lina': [78, 80, 75, 77, 79, 76],
        'u-ivan': [82, 79, 84, 81, 80, 83], 'u-zara': [88, 86, 90, 85, 87, 89],
        'u-kofi': [70, 68, 72, 66, 71, 69], 'u-elena': [84, 82, 86, 83, 85, 81],
        'u-grace': [90, 88, 92, 89, 91, 87], 'u-tunde': [74, 72, 76, 70, 73, 75],
        'u-nina': [85, 83, 87, 84, 86, 82], 'u-rahman': [80, 82, 78, 81, 79, 83],
      },
    },
  };

  const out: TopicMastery[] = [];
  let n = 0;
  const covered = new Set<string>();
  for (const [classId, cfg] of Object.entries(plan)) {
    const topics = topicsOf(cfg.mat);
    for (const [studentId, targets] of Object.entries(cfg.targets)) {
      covered.add(`${classId}:${studentId}`);
      const rand = rng(700 + n);
      targets.forEach((mastery, ti) => {
        const attempts = 3 + Math.floor(rand() * 5);
        const correct = Math.round((attempts * mastery) / 100);
        out.push({
          studentId, classId, topic: topics[ti],
          mastery: Math.round((correct / attempts) * 100),
          attempts, correct,
          lastUpdated: `2026-10-${String(1 + ((n + ti) % 14)).padStart(2, '0')}T09:00:00.000Z`,
        });
      });
      n++;
    }
  }

  // gap-fill: every (class, member) pair not in the hand-tuned plan gets
  // generated mastery records on that class's first material — full heatmaps
  const firstMaterialOf: Record<string, string> = {
    'cls-os': 'mat-os-ch3', 'cls-db': 'mat-db-5', 'cls-ml': 'mat-ml-2', 'cls-web': 'mat-web-3',
    'cls-algo': 'mat-algo-2', 'cls-net': 'mat-net-3', 'cls-dl': 'mat-dl-5', 'cls-sec': 'mat-sec-2',
    'cls-ds': 'mat-ds-1', 'cls-eth': 'mat-eth-3', 'cls-hci': 'mat-hci-4', 'cls-mob': 'mat-mob-2',
  };
  for (const [classId, members] of Object.entries(MEMBERSHIPS)) {
    const topics = topicsOf(firstMaterialOf[classId] ?? '');
    if (topics.length === 0) continue;
    for (const studentId of members) {
      if (covered.has(`${classId}:${studentId}`)) continue;
      const rand = rng(900 + n);
      topics.forEach((_t, ti) => {
        const target = 50 + Math.floor(rand() * 45); // 50–94
        const attempts = 2 + Math.floor(rand() * 6);
        const correct = Math.round((attempts * target) / 100);
        out.push({
          studentId, classId, topic: topics[ti],
          mastery: Math.round((correct / attempts) * 100),
          attempts, correct,
          lastUpdated: `2026-10-${String(1 + ((n + ti) % 14)).padStart(2, '0')}T1${ti % 6}:00:00.000Z`,
        });
      });
      n++;
    }
  }
  return out;
}

// ── mistake center ─────────────────────────────────────────────────────────
function buildMistakes(genQs: GeneratedQuestion[]): Mistake[] {
  const q = (id: string) => genQs.find((x) => x.id === id)!;
  const defs: [string, string, boolean][] = [
    ['u-mita', 'gq-2', true], ['u-mita', 'gq-7', false], ['u-mita', 'gq-4', false], ['u-mita', 'gq-6', false],
    ['u-therena', 'gq-3', true], ['u-therena', 'gq-6', false], ['u-therena', 'gq-8', false],
    ['u-aya', 'gq-7', true], ['u-aya', 'gq-3', false],
    ['u-daniel', 'gq-1', false], ['u-daniel', 'gq-2', false], ['u-daniel', 'gq-6', false], ['u-daniel', 'gq-7', false], ['u-daniel', 'gq-8', false],
    ['u-fatima', 'gq-6', false], ['u-fatima', 'gq-4', true],
    ['u-yuki', 'gq-12', false], ['u-yuki', 'gq-9', false],
    ['u-tunde', 'gq-17', false], ['u-tunde', 'gq-15', false], ['u-tunde', 'gq-16', false],
    ['u-kofi', 'gq-12', false], ['u-kofi', 'gq-21', false],
    ['u-nina', 'gq-16', true],
    ['u-zara', 'gq-21', false], ['u-zara', 'gq-13', true],
    ['u-hassan', 'gq-14', false], ['u-hassan', 'gq-15', true],
    ['u-grace', 'gq-19', false],
    ['u-pedro', 'gq-18', true],
  ];
  // new students: mistakes drawn from the AI-generated question pool of the
  // newer classes, distributed deterministically
  const generated = genQs.filter((q) => !/^gq-\d+$/.test(q.id));
  const NEW_IDS = [
    'u-s01', 'u-s02', 'u-s03', 'u-s04', 'u-s05', 'u-s06', 'u-s07', 'u-s08',
    'u-s09', 'u-s10', 'u-s11', 'u-s12', 'u-s13', 'u-s14', 'u-s15', 'u-s16',
    'u-s17', 'u-s18', 'u-s19', 'u-s20', 'u-s21', 'u-s22', 'u-s23', 'u-s24',
  ];
  generated.forEach((q, i) => {
    if (i % 2 === 0) defs.push([NEW_IDS[i % NEW_IDS.length], q.id, i % 6 === 0]);
  });
  return defs.map(([studentId, qid, resolved], i) => {
    const src = q(qid);
    return {
      id: `mis-${i + 1}`, studentId, classId: src.classId, topic: src.topic,
      questionId: src.id, questionText: src.question,
      studentAnswer: 'A plausible but incorrect answer chosen under time pressure.',
      correctAnswer: String(src.correctAnswer),
      explanation: src.explanation,
      resolved,
      createdAt: `2026-10-${String((i % 14) + 1).padStart(2, '0')}T10:00:00.000Z`,
    };
  });
}

// ── AI tutor sessions ──────────────────────────────────────────────────────
function buildTutorSessions(): TutorSession[] {
  return [
    {
      id: 'ts-mita-1', userId: 'u-mita', classId: 'cls-os', mode: 'EXPLAIN',
      messages: [
        { role: 'AI', text: 'Explain mode: what topic from Chapter 3 should we unpack?', createdAt: '2026-10-02T10:00:00.000Z' },
        { role: 'USER', text: 'I keep confusing turnaround time and waiting time.', createdAt: '2026-10-02T10:01:00.000Z' },
        { role: 'AI', text: 'Turnaround = submission to completion (waiting + burst). Waiting = time in the ready queue only. Turnaround always includes waiting — waiting never includes execution.', createdAt: '2026-10-02T10:01:20.000Z' },
        { role: 'USER', text: 'So if waiting is 5ms and burst is 8ms, turnaround is 13ms?', createdAt: '2026-10-02T10:02:00.000Z' },
        { role: 'AI', text: 'Exactly right. Try the FCFS example in Quest 1 to consolidate it.', createdAt: '2026-10-02T10:02:10.000Z' },
      ],
      quiz: null, createdAt: '2026-10-02T10:00:00.000Z',
    },
    {
      id: 'ts-mita-2', userId: 'u-mita', classId: 'cls-os', mode: 'QUIZ_ME',
      messages: [
        { role: 'AI', text: 'Quiz Me mode — I will ask about Chapter 3 topics. Ready?', createdAt: '2026-10-08T10:00:00.000Z' },
        { role: 'USER', text: 'Ready!', createdAt: '2026-10-08T10:00:10.000Z' },
      ],
      quiz: { questionId: 'gq-1', answered: true }, createdAt: '2026-10-08T10:00:00.000Z',
    },
    {
      id: 'ts-aya-1', userId: 'u-aya', classId: 'cls-os', mode: 'NORMAL',
      messages: [
        { role: 'AI', text: 'Ask me anything about your course materials.', createdAt: '2026-10-06T09:00:00.000Z' },
        { role: 'USER', text: 'Why does SJF need burst lengths in advance?', createdAt: '2026-10-06T09:01:00.000Z' },
        { role: 'AI', text: 'SJF picks the smallest next CPU burst, so it must predict it — usually via exponential averaging of past bursts. That is why real systems approximate it rather than implement it exactly.', createdAt: '2026-10-06T09:01:30.000Z' },
      ],
      quiz: null, createdAt: '2026-10-06T09:00:00.000Z',
    },
    {
      id: 'ts-therena-1', userId: 'u-therena', classId: 'cls-db', mode: 'SOCRATIC',
      messages: [
        { role: 'AI', text: 'Socratic mode on Chapter 5: what do you think happens to unmatched rows in an INNER JOIN?', createdAt: '2026-10-09T14:00:00.000Z' },
        { role: 'USER', text: 'They are just… skipped?', createdAt: '2026-10-09T14:01:00.000Z' },
        { role: 'AI', text: 'Exactly. Now: which join would keep them, and at what cost?', createdAt: '2026-10-09T14:01:30.000Z' },
        { role: 'USER', text: 'A LEFT JOIN keeps them with NULLs on the right side. The cost is more rows and trickier aggregation.', createdAt: '2026-10-09T14:02:00.000Z' },
        { role: 'AI', text: 'Well reasoned. That NULL-handling instinct will serve you in the Quest 2 GROUP BY questions.', createdAt: '2026-10-09T14:02:20.000Z' },
      ],
      quiz: null, createdAt: '2026-10-09T14:00:00.000Z',
    },
    {
      id: 'ts-daniel-1', userId: 'u-daniel', classId: 'cls-os', mode: 'HINTS',
      messages: [
        { role: 'AI', text: 'Hints mode — I will nudge, not tell. What is the first thing you check when a schedule looks wrong?', createdAt: '2026-10-11T16:00:00.000Z' },
        { role: 'USER', text: 'The arrival order?', createdAt: '2026-10-11T16:00:30.000Z' },
        { role: 'AI', text: 'Good start. Hint: for SJF, arrival order matters less than something else about each process. What single value decides SJF?', createdAt: '2026-10-11T16:01:00.000Z' },
        { role: 'USER', text: 'The next CPU burst length!', createdAt: '2026-10-11T16:01:30.000Z' },
      ],
      quiz: null, createdAt: '2026-10-11T16:00:00.000Z',
    },
    {
      id: 'ts-mei-1', userId: 'u-mei', classId: 'cls-ml', mode: 'STUDY_PLAN',
      messages: [
        { role: 'AI', text: 'Study Plan mode: you scored 94 on supervised learning. Want a push toward neural networks mastery?', createdAt: '2026-10-14T18:00:00.000Z' },
        { role: 'USER', text: 'Yes — especially backpropagation intuition.', createdAt: '2026-10-14T18:00:20.000Z' },
        { role: 'AI', text: 'Plan: Day 1 — trace one gradient by hand through a 2-layer network. Day 2 — implement ReLU + MSE forward pass. Day 3 — add the backward pass and compare with a library. Then retake the practical task.', createdAt: '2026-10-14T18:01:00.000Z' },
      ],
      quiz: null, createdAt: '2026-10-14T18:00:00.000Z',
    },
    {
      id: 'ts-zara-1', userId: 'u-zara', classId: 'cls-web', mode: 'EXPLAIN',
      messages: [
        { role: 'AI', text: 'What should we unpack from the Web Engineering chapter?', createdAt: '2026-10-16T10:00:00.000Z' },
        { role: 'USER', text: 'Why is 422 better than 400 for validation errors?', createdAt: '2026-10-16T10:00:20.000Z' },
        { role: 'AI', text: '400 means malformed syntax — the server could not parse the request. 422 means the request was well-formed but semantically invalid, like a negative age. Precise codes let API clients branch correctly.', createdAt: '2026-10-16T10:00:50.000Z' },
      ],
      quiz: null, createdAt: '2026-10-16T10:00:00.000Z',
    },
    {
      id: 'ts-s02-1', userId: 'u-s02', classId: 'cls-ds', mode: 'NORMAL',
      messages: [
        { role: 'AI', text: 'Ask me anything about the Data Science chapter.', createdAt: '2026-10-17T09:00:00.000Z' },
        { role: 'USER', text: 'Why is the median better than the mean for salaries?', createdAt: '2026-10-17T09:01:00.000Z' },
        { role: 'AI', text: 'Salaries have a long right tail — a few very high values pull the mean up while the median stays at what a typical person earns. The chapter flags exactly this: mean far above median signals skew.', createdAt: '2026-10-17T09:01:30.000Z' },
      ],
      quiz: null, createdAt: '2026-10-17T09:00:00.000Z',
    },
    {
      id: 'ts-s09-1', userId: 'u-s09', classId: 'cls-hci', mode: 'SOCRATIC',
      messages: [
        { role: 'AI', text: 'Socratic mode on trust: what do you think happens to user verification when an AI always sounds confident?', createdAt: '2026-10-18T14:00:00.000Z' },
        { role: 'USER', text: 'People stop checking, because it never signals doubt.', createdAt: '2026-10-18T14:01:00.000Z' },
        { role: 'AI', text: 'Exactly — calibrated trust breaks when the interface hides uncertainty. What design cue from the chapter could repair it?', createdAt: '2026-10-18T14:01:30.000Z' },
      ],
      quiz: null, createdAt: '2026-10-18T14:00:00.000Z',
    },
    {
      id: 'ts-s13-1', userId: 'u-s13', classId: 'cls-mob', mode: 'HINTS',
      messages: [
        { role: 'AI', text: 'Hints mode — what are you stuck on in the cloud chapter?', createdAt: '2026-10-19T11:00:00.000Z' },
        { role: 'USER', text: 'When would I pick VMs over containers?', createdAt: '2026-10-19T11:00:30.000Z' },
        { role: 'AI', text: 'Hint: think about what each shares with its neighbors. One shares a kernel, the other shares only hardware — which isolation does a legacy app with a strange OS requirement need?', createdAt: '2026-10-19T11:01:00.000Z' },
      ],
      quiz: null, createdAt: '2026-10-19T11:00:00.000Z',
    },
    {
      id: 'ts-s21-1', userId: 'u-s21', classId: 'cls-algo', mode: 'QUIZ_ME',
      messages: [
        { role: 'AI', text: 'Quiz Me mode on Chapter 2 — ready when you are.', createdAt: '2026-10-20T16:00:00.000Z' },
        { role: 'USER', text: 'Go.', createdAt: '2026-10-20T16:00:10.000Z' },
      ],
      quiz: { questionId: 'gq-1', answered: false }, createdAt: '2026-10-20T16:00:00.000Z',
    },
  ];
}

// ── achievements ───────────────────────────────────────────────────────────
function buildAchievements(): Record<string, AchievementCode[]> {
  const all: AchievementCode[] = ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER', 'TUTOR_USER', 'FIRST_RESOLVE'];
  return {
    'u-mita': all,
    'u-therena': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER', 'TUTOR_USER'],
    'u-aya': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER', 'TUTOR_USER'],
    'u-rahman': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER'],
    'u-fatima': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    'u-sokha': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER'],
    'u-daniel': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS'],
    'u-mei': all,
    'u-lina': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    'u-pedro': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER'],
    'u-amara': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER'],
    'u-yuki': ['FIRST_ASSESSMENT', 'FIRST_QUIZ'],
    'u-ivan': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    'u-zara': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'FIRST_RESOLVE'],
    'u-kofi': ['FIRST_ASSESSMENT', 'FIRST_QUIZ'],
    'u-elena': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    'u-hassan': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'FIRST_RESOLVE'],
    'u-grace': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    'u-tunde': ['FIRST_ASSESSMENT'],
    'u-nina': ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER'],
  };
}

const ACHIEVEMENTS_FINAL = (() => {
  const base = buildAchievements();
  const NEW_IDS = [
    'u-s01', 'u-s02', 'u-s03', 'u-s04', 'u-s05', 'u-s06', 'u-s07', 'u-s08',
    'u-s09', 'u-s10', 'u-s11', 'u-s12', 'u-s13', 'u-s14', 'u-s15', 'u-s16',
    'u-s17', 'u-s18', 'u-s19', 'u-s20', 'u-s21', 'u-s22', 'u-s23', 'u-s24',
  ];
  const tiers: AchievementCode[][] = [
    ['FIRST_ASSESSMENT'],
    ['FIRST_ASSESSMENT', 'TEN_QUESTIONS'],
    ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ'],
    ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'TUTOR_USER'],
    ['FIRST_ASSESSMENT', 'TEN_QUESTIONS', 'FIRST_QUIZ', 'DIALOGUER', 'TUTOR_USER'],
  ];
  NEW_IDS.forEach((id, i) => {
    base[id] = tiers[i % tiers.length];
  });
  return base;
})();

// ── entry point ────────────────────────────────────────────────────────────
export function seedDemoWorld() {
  try {
    if (localStorage.getItem(SEED_FLAG)) return;

    // migration: if the database only contains our previous demo accounts,
    // wipe it and rebuild the richer world. Real user data is never touched.
    const existing = store.listUsers();
    const demoOnly =
      existing.length > 0 &&
      existing.every((u) => u.id.startsWith('u-') && u.email.endsWith('@skillquest.dev'));
    if (existing.length > 0 && !demoOnly) {
      localStorage.setItem(SEED_FLAG, '1');
      return;
    }
    if (demoOnly) {
      for (const key of Object.keys(localStorage)) {
        if (key.startsWith('asq_')) localStorage.removeItem(key);
      }
    }

    const { users } = buildUsers();
    store.saveUsers(users);

    const { subjects, classes, materials } = buildPlatform();
    saveKey<Subject>('subjects', subjects);
    saveKey<ClassRoom>('classes', classes);
    saveKey<Material>('materials', materials);
    classMembersSvc.save(buildMemberships());

    const genQs = buildGenQuestions();
    saveKey<GeneratedQuestion>('genQuestions', genQs);

    const { assignments, submissions } = buildAssignments(genQs);
    saveKey<Assignment>('assignments', assignments);
    saveKey<AssignmentSubmission>('submissions', submissions);

    store.saveAssessments(buildAssessments());
    saveKey<TopicMastery>('mastery', buildMastery(materials));
    saveKey<Mistake>('mistakes', buildMistakes(genQs));
    saveKey<TutorSession>('tutorSessions', buildTutorSessions());
    localStorage.setItem('asq_achievements', JSON.stringify(ACHIEVEMENTS_FINAL));

    localStorage.setItem(SEED_FLAG, '1');
    console.info(
      `[AI SkillQuest] Demo world seeded: ${users.length} users, ${classes.length} classes, ` +
      `${assignments.length} assignments, ${submissions.length} submissions. Demo password for every account: demo123`
    );
  } catch (e) {
    console.error('[AI SkillQuest] demo seed failed:', e);
  }
}

/**
 * Wipe every local record (including accounts you registered yourself) and
 * rebuild the full demo world from scratch. Used by the login page's
 * "Load fresh demo data" button.
 */
export function resetDemoWorld() {
  for (const key of Object.keys(localStorage)) {
    if (key.startsWith('asq_')) localStorage.removeItem(key);
  }
  localStorage.removeItem(SEED_FLAG);
  seedDemoWorld();
}
