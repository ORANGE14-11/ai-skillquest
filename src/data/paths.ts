// ── learning paths & projects catalog ────────────────────────────────────────
// Static premium content catalog for the redesigned platform. Enrollment
// progress is tracked per-user in localStorage (see gamification service).

export type TileTone = 'purple' | 'blue' | 'mint' | 'peach' | 'rose' | 'sky';

export interface PathCourse {
  title: string;
  lessons: number;
  minutes: number;
}

export interface LearningPath {
  id: string;
  title: string;
  tagline: string;
  description: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  tone: TileTone;
  icon: string; // lucide icon name, mapped in components
  weeks: number;
  courses: PathCourse[];
  skills: string[];
  learners: number;
  rating: number;
}

export const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'python', title: 'Python Programming', tagline: 'Start from zero',
    description: 'Variables to OOP, files, exceptions and clean coding habits — the foundation every AI skill is built on.',
    level: 'Beginner', tone: 'sky', icon: 'Code2', weeks: 6,
    courses: [
      { title: 'Python Basics', lessons: 24, minutes: 210 },
      { title: 'Data Structures', lessons: 18, minutes: 180 },
      { title: 'OOP & Files', lessons: 16, minutes: 150 },
    ],
    skills: ['Syntax', 'Functions', 'OOP', 'Debugging'], learners: 12840, rating: 4.8,
  },
  {
    id: 'ai', title: 'Artificial Intelligence', tagline: 'Think in systems',
    description: 'Search, knowledge representation, reasoning and agents — the classical core behind modern AI.',
    level: 'Beginner', tone: 'purple', icon: 'BrainCircuit', weeks: 8,
    courses: [
      { title: 'AI Foundations', lessons: 20, minutes: 190 },
      { title: 'Search & Planning', lessons: 16, minutes: 160 },
      { title: 'Reasoning Under Uncertainty', lessons: 14, minutes: 140 },
    ],
    skills: ['Agents', 'Search', 'Logic', 'Bayes Nets'], learners: 9320, rating: 4.7,
  },
  {
    id: 'ml', title: 'Machine Learning', tagline: 'Build smart models',
    description: 'Regression to ensembles, evaluation and feature engineering — train models that generalize.',
    level: 'Intermediate', tone: 'mint', icon: 'BarChart3', weeks: 10,
    courses: [
      { title: 'Supervised Learning', lessons: 22, minutes: 240 },
      { title: 'Unsupervised & Evaluation', lessons: 18, minutes: 190 },
      { title: 'Ensembles & Tuning', lessons: 14, minutes: 160 },
    ],
    skills: ['scikit-learn', 'Evaluation', 'Features', 'Pipelines'], learners: 8460, rating: 4.9,
  },
  {
    id: 'dl', title: 'Deep Learning', tagline: 'Neural nets that see',
    description: 'Backprop, CNNs, RNNs and training tricks — from perceptrons to modern architectures.',
    level: 'Advanced', tone: 'rose', icon: 'Network', weeks: 12,
    courses: [
      { title: 'Neural Network Fundamentals', lessons: 20, minutes: 230 },
      { title: 'CNNs for Vision', lessons: 18, minutes: 210 },
      { title: 'Sequences & Transformers', lessons: 16, minutes: 200 },
    ],
    skills: ['PyTorch', 'CNN', 'Attention', 'Optimization'], learners: 6120, rating: 4.8,
  },
  {
    id: 'ds', title: 'Data Science', tagline: 'Analyze & visualize',
    description: 'Pandas, visualization, statistics and storytelling — turn raw data into decisions.',
    level: 'Intermediate', tone: 'peach', icon: 'PieChart', weeks: 8,
    courses: [
      { title: 'Data Wrangling with Pandas', lessons: 20, minutes: 200 },
      { title: 'Visualization & Statistics', lessons: 18, minutes: 180 },
      { title: 'Real-World Case Studies', lessons: 12, minutes: 150 },
    ],
    skills: ['Pandas', 'SQL', 'Statistics', 'Plotly'], learners: 10230, rating: 4.7,
  },
  {
    id: 'web', title: 'Web Development', tagline: 'Build modern websites',
    description: 'HTML to React, APIs and deployment — ship fast, accessible, production-ready web apps.',
    level: 'Beginner', tone: 'blue', icon: 'Globe', weeks: 10,
    courses: [
      { title: 'HTML, CSS & Responsive Design', lessons: 22, minutes: 200 },
      { title: 'JavaScript & React', lessons: 26, minutes: 280 },
      { title: 'APIs & Deployment', lessons: 14, minutes: 150 },
    ],
    skills: ['React', 'TypeScript', 'REST', 'Vite'], learners: 15420, rating: 4.8,
  },
  {
    id: 'cv', title: 'Computer Vision', tagline: 'Teach machines to see',
    description: 'Image classification, detection and segmentation — OpenCV to YOLO in practice.',
    level: 'Advanced', tone: 'mint', icon: 'ScanEye', weeks: 10,
    courses: [
      { title: 'Images & OpenCV', lessons: 16, minutes: 170 },
      { title: 'Detection with YOLO', lessons: 18, minutes: 210 },
      { title: 'Segmentation Projects', lessons: 12, minutes: 140 },
    ],
    skills: ['OpenCV', 'YOLO', 'Augmentation', 'Metrics'], learners: 4890, rating: 4.6,
  },
  {
    id: 'nlp', title: 'Natural Language Processing', tagline: 'Language at scale',
    description: 'From tokenization to transformers — build models that read, summarize and answer.',
    level: 'Advanced', tone: 'purple', icon: 'MessageSquareText', weeks: 10,
    courses: [
      { title: 'Text Processing & Embeddings', lessons: 18, minutes: 190 },
      { title: 'Transformers & Fine-tuning', lessons: 20, minutes: 230 },
      { title: 'RAG & Applications', lessons: 14, minutes: 160 },
    ],
    skills: ['Transformers', 'Embeddings', 'RAG', 'Fine-tuning'], learners: 5670, rating: 4.9,
  },
  {
    id: 'genai', title: 'Generative AI', tagline: 'Create with models',
    description: 'Prompt engineering, diffusion, agents and AI product design — ship creative AI features.',
    level: 'Intermediate', tone: 'rose', icon: 'Sparkles', weeks: 8,
    courses: [
      { title: 'Prompt Engineering', lessons: 14, minutes: 130 },
      { title: 'Image & Music Generation', lessons: 14, minutes: 150 },
      { title: 'Agents & Product Design', lessons: 16, minutes: 170 },
    ],
    skills: ['Prompting', 'Agents', 'Diffusion', 'UX'], learners: 12110, rating: 4.8,
  },
  {
    id: 'aieng', title: 'AI Engineering', tagline: 'Ship AI to production',
    description: 'MLOps, evaluation, monitoring and cost — run reliable AI systems at real-world scale.',
    level: 'Advanced', tone: 'blue', icon: 'Cpu', weeks: 12,
    courses: [
      { title: 'ML Systems & Pipelines', lessons: 18, minutes: 210 },
      { title: 'Evaluation & Monitoring', lessons: 16, minutes: 190 },
      { title: 'LLMs in Production', lessons: 16, minutes: 200 },
    ],
    skills: ['MLOps', 'Evals', 'Observability', 'Cost'], learners: 3980, rating: 4.7,
  },
];

export interface Project {
  id: string;
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  tone: TileTone;
  icon: string;
  tech: string[];
  steps: number;
  minutes: number;
  xp: number;
  category: string;
}

export const PROJECTS: Project[] = [
  {
    id: 'metro-exit', title: 'Metro Exit Counter', category: 'Computer Vision',
    description: 'Count passengers leaving a metro station from CCTV-style video using detection + tracking.',
    difficulty: 'Beginner', tone: 'mint', icon: 'ScanEye', tech: ['Python', 'OpenCV', 'YOLOv8'], steps: 8, minutes: 180, xp: 300,
  },
  {
    id: 'resume-screener', title: 'AI Resume Screener', category: 'NLP',
    description: 'Rank resumes against a job description with sentence embeddings and explainable scores.',
    difficulty: 'Intermediate', tone: 'purple', icon: 'FileSearch', tech: ['Python', 'BERT', 'Streamlit'], steps: 10, minutes: 300, xp: 500,
  },
  {
    id: 'food-runner', title: 'Food Endless Runner', category: '3D Game',
    description: 'A browser endless-runner where you dodge junk food — built with Three.js and keyboard controls.',
    difficulty: 'Beginner', tone: 'peach', icon: 'Gamepad2', tech: ['JavaScript', 'Three.js'], steps: 7, minutes: 150, xp: 250,
  },
  {
    id: 'ai-agent', title: 'My AI Agent', category: 'AI Assistant',
    description: 'A personal assistant agent that plans tasks, calls tools and summarizes your day.',
    difficulty: 'Advanced', tone: 'blue', icon: 'Bot', tech: ['Python', 'LLM APIs', 'RAG'], steps: 12, minutes: 420, xp: 700,
  },
  {
    id: 'sales-forecast', title: 'Sales Forecast Dashboard', category: 'Data Science',
    description: 'Forecast weekly sales with gradient boosting and visualize trends in an interactive dashboard.',
    difficulty: 'Intermediate', tone: 'sky', icon: 'LineChart', tech: ['Python', 'XGBoost', 'Plotly'], steps: 9, minutes: 240, xp: 400,
  },
  {
    id: 'chat-rag', title: 'Chat with Your Notes', category: 'Generative AI',
    description: 'A RAG app that answers questions from your lecture notes with cited sources.',
    difficulty: 'Intermediate', tone: 'rose', icon: 'MessagesSquare', tech: ['Python', 'Embeddings', 'FastAPI'], steps: 11, minutes: 330, xp: 550,
  },
  {
    id: 'plant-doctor', title: 'Plant Disease Detector', category: 'Computer Vision',
    description: 'Classify leaf diseases from phone photos and suggest treatments, deployed as a mobile web app.',
    difficulty: 'Advanced', tone: 'mint', icon: 'Leaf', tech: ['PyTorch', 'CNN', 'ONNX'], steps: 12, minutes: 400, xp: 650,
  },
  {
    id: 'study-planner', title: 'Smart Study Planner', category: 'Web Development',
    description: 'A React planner that turns your syllabus into a spaced-repetition schedule with streaks.',
    difficulty: 'Beginner', tone: 'purple', icon: 'CalendarDays', tech: ['React', 'TypeScript', 'LocalStorage'], steps: 8, minutes: 200, xp: 300,
  },
];
