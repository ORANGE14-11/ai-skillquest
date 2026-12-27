// ── course content library ───────────────────────────────────────────────────
// Real lesson content for the SkillQuest course system. Three courses are
// fully populated (Python from Zero, Machine Learning, Data Analysis); the
// rest ship with genuine starter lessons and grow through the teacher CMS.
// Nothing here is hardcoded into components — pages read this catalog through
// courseService, and teacher-created courses merge into the same catalog.

import type { TileTone } from './paths';
import { PYTHON_COURSE } from './pythonCourse';

export interface LessonQuiz {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

// ── rich lesson content blocks (V4) ────────────────────────────────────────
export type ContentBlock =
  | { t: 'p'; text: string }
  | { t: 'h'; text: string }
  | { t: 'list'; items: string[]; ordered?: boolean }
  | { t: 'code'; lang: string; snippet: string }
  | { t: 'note'; text: string }
  | { t: 'table'; head: string[]; rows: string[][] };

export interface KeyTerm {
  term: string;
  def: string;
}

export interface Misconception {
  wrong: string;
  right: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: 'text' | 'code' | 'quiz';
  minutes: number;
  /** paragraphs of the lesson body (text lessons) */
  content?: string[];
  /** structured body — rendered in order after `content` when present */
  blocks?: ContentBlock[];
  /** code example (code lessons) */
  code?: { lang: string; snippet: string };
  quiz?: LessonQuiz;
  // ── V4 structured teaching fields ──
  /** what the student will be able to do after this lesson */
  objectives?: string[];
  /** key terminology with definitions */
  keyTerms?: KeyTerm[];
  /** real-world application examples */
  examples?: string[];
  /** common misunderstandings, corrected */
  misconceptions?: Misconception[];
  /** wrap-up paragraph */
  summary?: string;
  /** pointers for going deeper */
  furtherReading?: string[];
  /** take-home task */
  homework?: string;
  /** linked Practice Lab exercise id, if any */
  exerciseId?: string;
}

export interface CourseModule {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  title: string;
  tagline: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  tone: TileTone;
  icon: string;
  instructor: { name: string; role: string; bio: string };
  weeks: number;
  skills: string[];
  prerequisites: string[];
  objectives: string[];
  rating: number;
  learners: number;
  /** who this course is for (V4) */
  audience?: string;
  /** estimated total study hours (V4) */
  hours?: number;
  modules: CourseModule[];
  published: boolean;
  custom?: boolean;
  ownerId?: string;
}

const P = (...paragraphs: string[]) => paragraphs;

import { composeCatalog } from './universityCourses';

const BASE_COURSES: Course[] = [
  PYTHON_COURSE,

  {
    id: 'machine-learning',
    title: 'Machine Learning',
    tagline: 'Build smart models',
    description:
      'From regression to evaluation: train models that generalize, measure them honestly, and know when they fail.',
    level: 'Intermediate', tone: 'mint', icon: 'BarChart3',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare; teaches evaluation-first machine learning.' },
    weeks: 10,
    skills: ['scikit-learn', 'Model evaluation', 'Feature engineering', 'Pipelines'],
    prerequisites: ['Python basics', 'Basic statistics'],
    objectives: [
      'Frame a real problem as a supervised or unsupervised task',
      'Train, validate and tune models without leaking data',
      'Choose the right metric for imbalanced and regression problems',
      'Diagnose overfitting vs underfitting with learning curves',
    ],
    rating: 4.9, learners: 8460,
    modules: [
      {
        id: 'ml-m1', title: 'Foundations',
        lessons: [
          {
            id: 'ml-1-1', title: 'What learning actually means', type: 'text', minutes: 9,
            content: P(
              'Machine learning fits a function to data instead of writing rules by hand. Supervised learning maps inputs to known labels; unsupervised learning finds structure without labels.',
              'The central danger is memorization: a model that aces training data but fails on new data has learned nothing useful. Everything in this course is about measuring and preventing that.',
            ),
          },
          {
            id: 'ml-1-2', title: 'Your first model in scikit-learn', type: 'code', minutes: 12,
            content: P('The scikit-learn API is always the same three steps: create, fit, predict.'),
            code: {
              lang: 'python',
              snippet: `from sklearn.linear_model import LinearRegression

# hours studied -> exam score
X = [[1], [2], [3], [4], [5]]
y = [52, 55, 61, 66, 72]

model = LinearRegression()
model.fit(X, y)

print("Prediction for 6h:", round(model.predict([[6]])[0], 1))
print("Slope:", round(model.coef_[0], 2))`,
            },
          },
          {
            id: 'ml-1-3', title: 'Checkpoint: train vs test', type: 'quiz', minutes: 5,
            quiz: {
              question: 'Why do we evaluate on a test set the model never saw during training?',
              options: [
                'To make training faster',
                'To estimate how the model performs on new, unseen data',
                'Because the training set is always too small',
                'To reduce the number of features',
              ],
              correct: 1,
              explanation: 'The test set simulates the future: it measures generalization. Evaluating on training data tells you only how well the model memorized.',
            },
          },
        ],
      },
    ],
    published: true,
  },

  {
    id: 'data-analysis',
    title: 'Data Analysis with Python',
    tagline: 'From raw data to insight',
    description:
      'Load, clean, transform and visualize real datasets with pandas — the daily workflow of every data professional.',
    level: 'Intermediate', tone: 'peach', icon: 'PieChart',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'Turned messy hospital data into decisions for a decade; pandas maximalist.' },
    weeks: 6,
    skills: ['pandas', 'Cleaning', 'GroupBy', 'Visualization'],
    prerequisites: ['Python basics'],
    objectives: [
      'Load CSV and JSON data into pandas DataFrames',
      'Handle missing values and wrong types without fear',
      'Answer questions with groupby aggregations',
      'Build readable charts that support a decision',
    ],
    rating: 4.7, learners: 9230,
    modules: [
      {
        id: 'da-m1', title: 'The pandas workflow',
        lessons: [
          {
            id: 'da-1-1', title: 'DataFrames: tables in Python', type: 'text', minutes: 8,
            content: P(
              'A DataFrame is a table: rows of observations, columns of features. Almost every analysis starts with reading one from a file and inspecting it with .head(), .info() and .describe().',
            ),
          },
          {
            id: 'da-1-2', title: 'Cleaning real-world data', type: 'code', minutes: 12,
            content: P('Real data is dirty. This pattern handles the three classic problems: missing values, wrong types and duplicates.'),
            code: {
              lang: 'python',
              snippet: `import pandas as pd

df = pd.DataFrame({
    "name": ["Ada", "Aya", "Ada", None],
    "score": ["92", "88", "92", "75"],
    "hours": [10, 8, 10, 6],
})

df = df.drop_duplicates()                    # remove exact dupes
df["score"] = df["score"].astype(int)        # fix types
df["name"] = df["name"].fillna("Unknown")    # fill gaps

print(df)
print("Mean score:", df["score"].mean())`,
            },
          },
          {
            id: 'da-1-3', title: 'Checkpoint: groupby', type: 'quiz', minutes: 5,
            quiz: {
              question: 'What does df.groupby("track")["score"].mean() compute?',
              options: [
                'The mean score across all rows',
                'The mean score per track',
                'The number of rows per track',
                'The median score per track',
              ],
              correct: 1,
              explanation: 'groupby("track") splits rows by track, then ["score"].mean() averages the score column within each group — split, apply, combine.',
            },
          },
        ],
      },
    ],
    published: true,
  },

  // ── starter courses: genuine first lessons, expanded via the teacher CMS ──
  {
    id: 'oop', title: 'Object-Oriented Programming', tagline: 'Model the world in code',
    description: 'Classes, objects, inheritance and composition — design Python programs that scale.',
    level: 'Intermediate', tone: 'purple', icon: 'Network',
    instructor: { name: 'Dr. Chen Wei', role: 'Senior Lecturer, Computer Science', bio: '10+ years teaching programming to university freshmen.' },
    weeks: 4, skills: ['Classes', 'Inheritance', 'Dataclasses', 'Design'],
    prerequisites: ['Python basics'], objectives: ['Design classes with clear responsibilities', 'Use inheritance and composition appropriately'],
    rating: 4.6, learners: 5310,
    modules: [
      {
        id: 'oop-m1', title: 'Classes & Objects',
        lessons: [
          {
            id: 'oop-1-1', title: 'Your first class', type: 'code', minutes: 10,
            content: P('A class is a blueprint; an object is a thing built from it. __init__ runs when the object is created.'),
            code: {
              lang: 'python',
              snippet: `class Student:
    def __init__(self, name, xp=0):
        self.name = name
        self.xp = xp

    def level(self):
        return self.xp // 300 + 1

ada = Student("Ada", 750)
print(ada.name, "is level", ada.level())`,
            },
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'dsa', title: 'Data Structures & Algorithms', tagline: 'Think in complexity',
    description: 'Arrays, lists, trees, graphs and the algorithms that traverse them — with Big-O intuition.',
    level: 'Intermediate', tone: 'blue', icon: 'Network',
    instructor: { name: 'Prof. Marcus Hale', role: 'Algorithms Professor', bio: 'Competitive programming coach; believes Big-O is a superpower.' },
    weeks: 8, skills: ['Big-O', 'Trees', 'Graphs', 'Dynamic programming'],
    prerequisites: ['Python basics'], objectives: ['Analyze time and space complexity', 'Implement core structures from scratch'],
    rating: 4.7, learners: 6120,
    modules: [
      {
        id: 'dsa-m1', title: 'Complexity',
        lessons: [
          {
            id: 'dsa-1-1', title: 'Big-O in one lesson', type: 'text', minutes: 9,
            content: P(
              'Big-O describes how work grows as input grows. O(1) is constant, O(n) is linear, O(n²) explodes. Choosing a hash table over a nested loop is the difference between milliseconds and minutes.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'math-ai', title: 'Mathematics for AI', tagline: 'The language of models',
    description: 'Linear algebra, calculus and probability — exactly the parts AI actually uses, nothing more.',
    level: 'Intermediate', tone: 'rose', icon: 'PieChart',
    instructor: { name: 'Dr. Ingrid Okafor', role: 'Applied Mathematician', bio: 'Teaches math through code, not chalk.' },
    weeks: 8, skills: ['Vectors', 'Matrices', 'Derivatives', 'Probability'],
    prerequisites: ['High-school algebra'], objectives: ['Read matrix notation fluently', 'Understand gradients and why they train models'],
    rating: 4.6, learners: 4480,
    modules: [
      {
        id: 'mai-m1', title: 'Vectors & Matrices',
        lessons: [
          {
            id: 'mai-1-1', title: 'Why AI is linear algebra', type: 'text', minutes: 8,
            content: P(
              'A dataset is a matrix; a model is a matrix multiply; an embedding is a vector. Once you see data as shapes, every neural network diagram becomes readable.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'stats-ds', title: 'Statistics for Data Science', tagline: 'Decide with evidence',
    description: 'Distributions, hypothesis testing and regression — the statistics that power honest data work.',
    level: 'Intermediate', tone: 'mint', icon: 'BarChart3',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'Turned messy hospital data into decisions for a decade.' },
    weeks: 6, skills: ['Distributions', 'Hypothesis tests', 'Confidence intervals', 'Regression'],
    prerequisites: ['Basic Python'], objectives: ['Choose the right test for a question', 'Avoid the classic statistical traps'],
    rating: 4.5, learners: 3940,
    modules: [
      {
        id: 'sd-m1', title: 'Thinking in distributions',
        lessons: [
          {
            id: 'sd-1-1', title: 'The normal distribution', type: 'text', minutes: 8,
            content: P(
              'The bell curve appears everywhere because many small independent effects add up. Mean and standard deviation fully describe it — which is why z-scores work.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'deep-learning', title: 'Deep Learning', tagline: 'Neural nets that see',
    description: 'Backpropagation, CNNs and transformers — how modern networks learn from data at scale.',
    level: 'Advanced', tone: 'rose', icon: 'Network',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare.' },
    weeks: 12, skills: ['PyTorch', 'CNNs', 'Attention', 'Training tricks'],
    prerequisites: ['Python', 'Linear algebra', 'ML basics'], objectives: ['Train a CNN that sees', 'Understand backpropagation intuitively'],
    rating: 4.8, learners: 6120,
    modules: [
      {
        id: 'dl-m1', title: 'Neural fundamentals',
        lessons: [
          {
            id: 'dl-1-1', title: 'A neuron is a weighted vote', type: 'text', minutes: 9,
            content: P(
              'A neuron multiplies inputs by learned weights, adds a bias, and squashes the result through an activation. Stack many and you get a universal function approximator — the rest is clever optimization.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'computer-vision', title: 'Computer Vision', tagline: 'Teach machines to see',
    description: 'Image classification, detection and segmentation — from OpenCV to YOLO in practice.',
    level: 'Advanced', tone: 'mint', icon: 'ScanEye',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare.' },
    weeks: 10, skills: ['OpenCV', 'YOLO', 'Augmentation', 'Metrics'],
    prerequisites: ['Python', 'Deep Learning basics'], objectives: ['Detect objects in images', 'Evaluate vision models honestly'],
    rating: 4.6, learners: 4890,
    modules: [
      {
        id: 'cv-m1', title: 'Images as data',
        lessons: [
          {
            id: 'cv-1-1', title: 'Pixels, channels and tensors', type: 'text', minutes: 8,
            content: P(
              'An image is a 3-D tensor: height × width × channels. Every vision pipeline — crop, normalize, augment — is a transformation of that tensor before it ever reaches a model.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'nlp', title: 'Natural Language Processing', tagline: 'Language at scale',
    description: 'Tokenization to transformers: build models that read, summarize and answer questions.',
    level: 'Advanced', tone: 'purple', icon: 'MessageSquareText',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare.' },
    weeks: 10, skills: ['Transformers', 'Embeddings', 'RAG', 'Fine-tuning'],
    prerequisites: ['Python', 'ML basics'], objectives: ['Explain how attention works', 'Build a RAG pipeline'],
    rating: 4.9, learners: 5670,
    modules: [
      {
        id: 'nlp-m1', title: 'Text as data',
        lessons: [
          {
            id: 'nlp-1-1', title: 'Tokens and embeddings', type: 'text', minutes: 9,
            content: P(
              'Language models never see words — they see tokens, mapped to vectors in a learned space. Meaning becomes geometry: "king − man + woman ≈ queen".',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'genai', title: 'Generative AI', tagline: 'Create with models',
    description: 'Prompt engineering, diffusion and agents — design and ship creative AI products.',
    level: 'Intermediate', tone: 'rose', icon: 'Sparkles',
    instructor: { name: 'Dr. Jun Park', role: 'AI Product Engineer', bio: 'Ships LLM products used by millions; prompt craftsperson.' },
    weeks: 8, skills: ['Prompting', 'Agents', 'Diffusion', 'Evals'],
    prerequisites: ['Python basics'], objectives: ['Engineer reliable prompts', 'Design an agent with tools'],
    rating: 4.8, learners: 12110,
    modules: [
      {
        id: 'ga-m1', title: 'Prompt engineering',
        lessons: [
          {
            id: 'ga-1-1', title: 'Anatomy of a great prompt', type: 'text', minutes: 8,
            content: P(
              'Role + task + context + format + constraints. Great prompts are specifications, not wishes — and specific prompts are the cheapest reliability tool in AI.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'ai-eng', title: 'AI Engineering', tagline: 'Ship AI to production',
    description: 'MLOps, evaluation, monitoring and cost — run reliable AI systems in the real world.',
    level: 'Advanced', tone: 'blue', icon: 'Cpu',
    instructor: { name: 'Dr. Jun Park', role: 'AI Product Engineer', bio: 'Ships LLM products used by millions.' },
    weeks: 12, skills: ['MLOps', 'Evaluation', 'Monitoring', 'Cost control'],
    prerequisites: ['ML basics', 'Python'], objectives: ['Design a production ML pipeline', 'Evaluate LLM systems in production'],
    rating: 4.7, learners: 3980,
    modules: [
      {
        id: 'aie-m1', title: 'Beyond the notebook',
        lessons: [
          {
            id: 'aie-1-1', title: 'Why 87% of models never ship', type: 'text', minutes: 9,
            content: P(
              'A notebook is a lab; production is a factory. Shipping requires reproducible pipelines, evaluation harnesses, monitoring and a rollback plan — the engineering, not the model, is the hard part.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'web-dev', title: 'Web Development', tagline: 'Build modern websites',
    description: 'HTML to React, APIs and deployment — ship fast, accessible, production-ready web apps.',
    level: 'Beginner', tone: 'blue', icon: 'Globe',
    instructor: { name: 'Prof. Marcus Hale', role: 'Algorithms Professor', bio: 'Competitive programming coach.' },
    weeks: 10, skills: ['HTML/CSS', 'JavaScript', 'React', 'Deployment'],
    prerequisites: ['None'], objectives: ['Build responsive pages', 'Create interactive React apps'],
    rating: 4.8, learners: 15420,
    modules: [
      {
        id: 'wd-m1', title: 'The web platform',
        lessons: [
          {
            id: 'wd-1-1', title: 'How the web actually works', type: 'text', minutes: 8,
            content: P(
              'A browser requests a URL, a server answers with HTML, CSS and JavaScript, and the browser paints pixels. Every web technology you will ever learn is a refinement of that round trip.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
  {
    id: 'git-github', title: 'Git & GitHub', tagline: 'Version control like a pro',
    description: 'Commits, branches, merges and pull requests — collaborate without losing work.',
    level: 'Beginner', tone: 'purple', icon: 'Code2',
    instructor: { name: 'Dr. Chen Wei', role: 'Senior Lecturer, Computer Science', bio: '10+ years teaching programming to university freshmen.' },
    weeks: 2, skills: ['Commits', 'Branches', 'Merging', 'Pull requests'],
    prerequisites: ['None'], objectives: ['Never lose work again', 'Collaborate on a shared codebase'],
    rating: 4.7, learners: 8760,
    modules: [
      {
        id: 'gg-m1', title: 'Core workflow',
        lessons: [
          {
            id: 'gg-1-1', title: 'Commit early, commit often', type: 'text', minutes: 7,
            content: P(
              'A commit is a save point with a message. Branch when you experiment, merge when it works. Master these four verbs — commit, branch, merge, push — and you can recover from any mistake.',
            ),
          },
        ],
      },
    ],
    published: true,
  },
];

/** Full catalog: flagship Python course + upgraded deep curricula + new subjects. */
export const COURSES: Course[] = composeCatalog(BASE_COURSES);

export const courseLessonsTotal = (c: Course) =>
  c.modules.reduce((s, m) => s + m.lessons.length, 0);
