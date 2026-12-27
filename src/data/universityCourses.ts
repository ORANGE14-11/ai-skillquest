// ── university catalog expansion (V4) ────────────────────────────────────────
// UPGRADE_COURSES replace thin catalog entries (same ids, deeper curricula);
// EXTRA_COURSES add the missing university subjects. Every lesson follows the
// platform teaching standard: objectives → explanation → key terms →
// misconceptions → summary.

import type { Course, Lesson } from './courses';

const P = (...paragraphs: string[]) => paragraphs;

/** compact lesson factory for catalog courses */
const L = (
  id: string, title: string, type: Lesson['type'], minutes: number,
  content: string[],
  extra: Partial<Lesson> = {},
): Lesson => ({ id, title, type, minutes, content, ...extra });

const quiz = (id: string, title: string, question: string, options: string[], correct: number, explanation: string, minutes = 5): Lesson => ({
  id, title, type: 'quiz', minutes,
  quiz: { question, options, correct, explanation },
});

// ═══════════════════════════════════════════════ UPGRADES ═══════════════════

export const UPGRADE_COURSES: Course[] = [
  {
    id: 'dsa', title: 'Data Structures & Algorithms', tagline: 'Think in complexity',
    description: 'Arrays to graphs, recursion to dynamic programming — the algorithmic core of computer science, with Python implementations and honest complexity analysis.',
    level: 'Intermediate', tone: 'blue', icon: 'Network',
    instructor: { name: 'Prof. Marcus Hale', role: 'Algorithms Professor', bio: 'Competitive programming coach; believes Big-O is a superpower.' },
    weeks: 10, hours: 42,
    audience: 'CS students preparing for technical interviews and anyone who wants to reason about efficiency rigorously.',
    skills: ['Big-O analysis', 'Arrays & lists', 'Trees & graphs', 'Hashing', 'Dynamic programming'],
    prerequisites: ['Python or Java basics'], objectives: ['Analyze time and space complexity', 'Choose the right structure for the access pattern', 'Implement searching, sorting and graph traversal'],
    rating: 4.7, learners: 6120,
    modules: [
      {
        id: 'dsa-m1', title: 'Complexity & Linear Structures',
        lessons: [
          L('dsa-1-1', 'Big-O in one lesson', 'text', 10, P(
            'Big-O describes how an algorithm\'s cost grows as input grows, ignoring constants and small inputs. O(1) constant, O(log n) halving (binary search), O(n) linear, O(n log n) efficient sorts, O(n²) pairwise comparisons, O(2ⁿ) explosive. The difference between O(n) and O(n²) is milliseconds vs. minutes at n = 1,000,000.',
            'Analyze by counting the dominant operation: loops nested k deep over n give O(nᵏ); halving the problem each step gives O(log n). Space complexity counts extra memory — recursion depth, auxiliary arrays.',
          ), { objectives: ['Rank complexities and predict growth', 'Derive Big-O from loop structure'], keyTerms: [{ term: 'Big-O', def: 'Upper bound of growth, ignoring constants.' }, { term: 'Amortized cost', def: 'Average cost per operation over a sequence.' }], misconceptions: [{ wrong: 'Big-O predicts exact runtime.', right: 'It predicts GROWTH. Constants and hardware matter at small n — which is why we also measure real benchmarks.' }], summary: 'Growth rates, not constants, decide scalability at scale. Learn the six landmarks and derive them from loop structure.' }),
          L('dsa-1-2', 'Arrays, linked lists, stacks and queues', 'code', 14, P(
            'Arrays offer O(1) index access but O(n) insertion; linked lists offer O(1) insertion at a known position but O(n) search. Stacks (LIFO) power undo, brackets matching and recursion; queues (FIFO) power task scheduling and BFS. Python\'s list is a dynamic array; collections.deque is the O(1)-both-ends queue.',
          ), { code: { lang: 'python', snippet: 'from collections import deque\n\n# stack: push / pop at the end\nstack = []\nstack.append("A"); stack.append("B")\nprint(stack.pop())          # B (LIFO)\n\n# queue: append right, pop left — O(1) both ends\ntasks = deque(["t1", "t2"])\ntasks.append("t3")\nprint(tasks.popleft())      # t1 (FIFO)\n\n# is a bracket string balanced?\ndef balanced(s):\n    pairs = {")": "(", "]": "[", "}": "{"}\n    st = []\n    for ch in s:\n        if ch in "([{": st.append(ch)\n        elif ch in pairs and (not st or st.pop() != pairs[ch]):\n            return False\n    return not st\nprint(balanced("([])"), balanced("([)]"))' }, keyTerms: [{ term: 'LIFO / FIFO', def: 'Stack (last-in-first-out) vs queue (first-in-first-out) discipline.' }], summary: 'Match structure to access pattern: index-heavy → array; insert/remove-heavy at ends → deque/stack/queue.', exerciseId: 'second-largest' }),
          quiz('dsa-1-3', 'Checkpoint: complexity', 'A loop scans a list, and for each element does a binary search over the rest. Total complexity?', ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], 1, 'n outer iterations × O(log n) binary search each = O(n log n). Multiply nested costs; the dominant product wins.'),
        ],
      },
      {
        id: 'dsa-m2', title: 'Trees, Hashing & Graphs',
        lessons: [
          L('dsa-2-1', 'Trees and binary search trees', 'text', 12, P(
            'A tree is a hierarchy: one root, each node has children, no cycles. Depth O(log n) balanced binary trees make search, insert and delete all O(log n); unbalanced degrades to O(n). BST rule: left subtree < node < right subtree — in-order traversal yields sorted order.',
            'Heaps (priority queues) keep the min/max at the root in O(1) and restore order in O(log n) — the engine of Dijkstra and scheduling. Tries compress dictionaries of strings by shared prefixes.',
          ), { objectives: ['Explain BST ordering and traversal orders', 'Know when balanced trees and heaps beat arrays'], keyTerms: [{ term: 'BST', def: 'Binary search tree: left < node < right.' }, { term: 'Heap', def: 'Complete tree with min/max at root; O(log n) restore.' }, { term: 'In-order traversal', def: 'Left, node, right — yields sorted order in a BST.' }], summary: 'Trees organize hierarchical and sorted data; balance is what keeps them fast. Heaps give instant access to the extreme value.' }),
          L('dsa-2-2', 'Hash tables: the workhorse', 'text', 10, P(
            'A hash table maps keys to slots via a hash function: average O(1) insert, lookup, delete — the reason Python dicts and sets feel instant. Collisions are resolved by chaining (lists per slot) or open addressing; load factor (entries/slots) triggers resizing, which rehashes everything — the source of dict\'s occasional pauses.',
            'Hashing turns search problems into lookup problems: deduplication, counting, two-sum, anagram grouping all collapse to one pass once you choose a dict.',
          ), { keyTerms: [{ term: 'Hash function', def: 'Maps a key to a slot index, uniformly.' }, { term: 'Load factor', def: 'Entries per slot; beyond ~0.7 performance degrades.' }, { term: 'Collision', def: 'Two keys hashing to the same slot.' }], misconceptions: [{ wrong: 'Hash tables are always O(1).', right: 'Average case, yes — adversarial keys or a bad hash degrade a bucket to O(n). Worst case matters in security-sensitive systems.' }], summary: 'Hashing converts search into lookup. Dicts/sets are the highest-leverage structures in everyday code.', exerciseId: 'word-frequency' }),
          L('dsa-2-3', 'Graphs and BFS/DFS', 'code', 14, P(
            'Graphs model networks: nodes + edges (social, road, dependency, neural). Represent as adjacency lists. BFS explores level by level with a queue — shortest unweighted paths. DFS dives deep with a stack/recursion — cycle detection, topological sort, connected components. Every graph problem is BFS, DFS, or shortest-path (Dijkstra/Bellman-Ford) in disguise.',
          ), { code: { lang: 'python', snippet: 'from collections import deque\n\ngraph = {"A": ["B", "C"], "B": ["D"], "C": ["D"], "D": []}\n\ndef bfs(start):\n    seen, q = {start}, deque([start])\n    order = []\n    while q:\n        node = q.popleft()\n        order.append(node)\n        for nxt in graph[node]:\n            if nxt not in seen:\n                seen.add(nxt)\n                q.append(nxt)\n    return order\n\nprint(bfs("A"))   # level by level: A B C D' }, keyTerms: [{ term: 'Adjacency list', def: 'Map of node → list of neighbors; space-efficient.' }, { term: 'BFS', def: 'Breadth-first: queue, level by level.' }, { term: 'DFS', def: 'Depth-first: stack/recursion, dive deep.' }], summary: 'Choose BFS for shortest unweighted paths, DFS for structure and cycles. Model with adjacency lists.', exerciseId: 'matrix-diagonal' }),
          quiz('dsa-2-4', 'Checkpoint: structures', 'Why is a balanced BST slower than a hash table for pure membership tests?', ['BST compares keys, hashing computes an index — O(log n) vs average O(1)', 'BSTs use more memory', 'Hash tables sort the data', 'They are not; both are O(1)'], 0, 'Each BST step is a comparison halving the range (log n steps); hashing jumps straight to the slot in average constant time. The BST pays off when ORDER matters: range queries and sorted iteration.'),
        ],
      },
      {
        id: 'dsa-m3', title: 'Sorting & Dynamic Programming',
        lessons: [
          L('dsa-3-1', 'Sorting: the classics that interviews love', 'text', 12, P(
            'Know the four: Bubble/Insertion O(n²) — teaching tools, insertion shines on nearly-sorted data; Merge sort O(n log n) stable, divide-and-conquer with arrays; Quick sort O(n log n) average, in-place, worst O(n²) — the practical default; Heap sort O(n log n) guaranteed, in-place, unstable. Python\'s sorted() uses Timsort: adaptive, stable, O(n log n) worst.',
            'Stability matters when records have multiple fields — sort by secondary then primary stably. Never write production sorts; do write them in interviews to demonstrate the patterns.',
          ), { keyTerms: [{ term: 'Stable sort', def: 'Equal keys keep their original relative order.' }, { term: 'In-place', def: 'O(1) extra memory beyond the input.' }, { term: 'Adaptive', def: 'Faster on partially sorted input.' }], summary: 'Merge = stable divide-and-conquer; Quick = fast in-place average; Heap = guaranteed; Timsort = all of it, production-ready.' }),
          L('dsa-3-2', 'Dynamic programming: recursion with memory', 'text', 13, P(
            'Dynamic programming applies when a problem has overlapping subproblems and optimal substructure — the naive recursion recomputes the same subanswers exponentially. Memoize (cache results) or build bottom-up (the Fibonacci lesson you already passed). The recipe: define the state, write the recurrence, choose memo or table, reconstruct if you need the path.',
            'Classic ladder: Fibonacci → climbing stairs → coin change (min coins) → 0/1 knapsack → longest common subsequence. Each adds one dimension to the state.',
          ), { objectives: ['Recognize DP problems', 'Write memoized and bottom-up solutions'], keyTerms: [{ term: 'Overlapping subproblems', def: 'Same subproblem solved many times in naive recursion.' }, { term: 'Optimal substructure', def: 'Optimal solution built from optimal sub-solutions.' }, { term: 'Memoization', def: 'Caching recursion results by state.' }], misconceptions: [{ wrong: 'DP is advanced recursion.', right: 'It is recursion + a cache + a state definition. If you can write the recurrence, memoization is one decorator (you met @lru_cache in the Lab).' }], summary: 'State + recurrence + memo/table. Master the five classics and interviews lose their mystery.', exerciseId: 'fib-memo' }),
          quiz('dsa-3-3', 'Checkpoint: sorting & DP', 'Merge sort\'s worst-case time and why it beats quicksort there?', ['O(n²) — simple loops', 'O(n log n) — it always splits evenly regardless of input', 'O(n) — linear passes', 'O(log n) — the merge tree depth'], 1, 'Merge sort divides in half unconditionally and merges linearly per level: log n levels × O(n) merges = O(n log n) worst case. Quicksort\'s partition can degrade to O(n²) on bad pivots — hence random pivots or introsort in practice.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'machine-learning', title: 'Machine Learning', tagline: 'Build smart models',
    description: 'From regression to evaluation: train models that generalize, measure them honestly, and know when they fail.',
    level: 'Intermediate', tone: 'mint', icon: 'BarChart3',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare; teaches evaluation-first machine learning.' },
    weeks: 10, hours: 40,
    audience: 'Students and engineers who know Python and want to train, evaluate and deploy real models.',
    skills: ['scikit-learn', 'Model evaluation', 'Feature engineering', 'Pipelines'],
    prerequisites: ['Python basics', 'Basic statistics'],
    objectives: ['Frame real problems as ML tasks', 'Train, validate and tune without data leakage', 'Choose honest metrics and diagnose overfitting'],
    rating: 4.9, learners: 8460,
    modules: [
      {
        id: 'ml-m1', title: 'Foundations',
        lessons: [
          L('ml-1-1', 'What learning actually means', 'text', 9, P(
            'Machine learning fits a function to data instead of writing rules by hand. Supervised learning maps inputs to known labels; unsupervised finds structure without labels. The central danger is memorization — a model that aces training data but fails on new data has learned nothing useful.',
          ), { keyTerms: [{ term: 'Generalization', def: 'Performance on unseen data — the only goal that matters.' }, { term: 'Overfitting', def: 'Learning noise instead of signal.' }], summary: 'ML = function fitting. Everything in the course serves generalization.' }),
          L('ml-1-2', 'Your first model in scikit-learn', 'code', 12, P(
            'The scikit-learn API is always three steps: create, fit, predict. Linear regression finds the line minimizing squared error; its learned parameters (coef_, intercept_) are interpretable.',
          ), { code: { lang: 'python', snippet: 'from sklearn.linear_model import LinearRegression\nX = [[1], [2], [3], [4], [5]]   # hours studied\ny = [52, 55, 61, 66, 72]       # exam score\nmodel = LinearRegression().fit(X, y)\nprint(round(model.predict([[6]])[0], 1))   # predicted score at 6h\nprint("slope:", round(model.coef_[0], 2))' }, keyTerms: [{ term: 'fit / predict', def: 'The universal two-step sklearn API.' }], summary: 'create → fit → predict. The pattern behind every model in the library.' }),
          quiz('ml-1-3', 'Checkpoint: train vs test', 'Why evaluate on a test set the model never saw during training?', ['To make training faster', 'To estimate performance on new, unseen data', 'Because the training set is always too small', 'To reduce the number of features'], 1, 'The test set simulates the future. Training accuracy measures memorization; test accuracy measures the thing you actually care about.'),
        ],
      },
      {
        id: 'ml-m2', title: 'Evaluation & Validation',
        lessons: [
          L('ml-2-1', 'The right metric for the job', 'text', 12, P(
            'Accuracy lies on imbalanced data — 99% healthy patients makes "always healthy" 99% accurate. Use precision (of my positives, how many are right), recall (of all real positives, how many I found), F1 (their balance), ROC-AUC (ranking quality), and confusion matrices to see WHERE errors live. Regression uses MAE, MSE, RMSE, R². Choose the metric from the COST of errors: false negatives in cancer screening are catastrophic → optimize recall.',
          ), { keyTerms: [{ term: 'Precision / Recall', def: 'Positive accuracy vs coverage of real positives.' }, { term: 'Confusion matrix', def: 'Counts of TP/FP/FN/TN.' }], misconceptions: [{ wrong: 'High accuracy means a good model.', right: 'On 1:99 imbalance, predicting the majority class gives 99% accuracy and zero value. Always check the confusion matrix.' }], summary: 'Metrics are chosen from error costs, not habit. Imbalance demands precision/recall/F1.' }),
          L('ml-2-2', 'Cross-validation and leakage', 'text', 12, P(
            'Cross-validation splits data into k folds, training on k−1 and validating on the last, rotating — giving k honest scores from limited data. Leakage, the silent killer: information from validation/test data influencing training. Classic leaks: fitting scalers or imputers on the full dataset before splitting, dropping duplicates after splitting, or features that encode the answer (patient ID as a predictor).',
            'The defense is the Pipeline: every preprocessing step that learns from data (scaling, imputation, encoding, feature selection) goes INSIDE the pipeline so it is fit on training folds only, never touching validation.',
          ), { keyTerms: [{ term: 'k-fold CV', def: 'Rotate validation across k folds for honest estimates.' }, { term: 'Data leakage', def: 'Test information influencing training; results too good to be true.' }, { term: 'Pipeline', def: 'Chains preprocessing + model; each fold refits the whole chain.' }], summary: 'Pipeline-everything + cross-validate = trustworthy scores. If results look miraculous, hunt for leakage.' }),
          quiz('ml-2-3', 'Checkpoint: metrics', 'A fraud detector flags 1% of transactions. 95% of its flags are fraud, but it catches only 40% of all fraud. Best description?', ['High precision, low recall', 'High recall, low precision', 'High accuracy', 'High F1'], 0, 'Of its positives, 95% correct = high precision. Of all real fraud, only 40% found = low recall. For fraud (missing one is costly), you would trade precision for recall with a lower threshold.'),
        ],
      },
      {
        id: 'ml-m3', title: 'Core Algorithms',
        lessons: [
          L('ml-3-1', 'Trees, forests and boosting', 'text', 13, P(
            'Decision trees split on the feature that best separates classes — readable, no scaling needed, but overfit alone. Random forests average hundreds of trees trained on bootstrapped samples with random feature subsets: variance drops, robustness rises. Gradient boosting (XGBoost, LightGBM) builds trees that correct previous trees\' errors sequentially — usually the strongest tabular performer, needing more tuning. Linear/logistic regression stays unbeatable for small, wide, noisy data and when interpretability matters.',
          ), { keyTerms: [{ term: 'Ensemble', def: 'Many models combined; variance (bagging) or bias (boosting) reduced.' }, { term: 'Bootstrap', def: 'Sampling with replacement to train diverse trees.' }], summary: 'Trees → forests fix their variance; boosting fixes their bias. Linear models remain the interpretable baseline.' }),
          L('ml-3-2', 'Hyperparameter tuning without cheating', 'code', 12, P(
            'GridSearchCV and RandomizedSearchCV wrap a pipeline in cross-validation to try parameter combinations honestly — never tune on the test set. Tune on validation via CV, then report ONCE on the untouched test set. The grid: model complexity (tree depth, n_estimators), regularization (C, alpha), and learning rate for boosters.',
          ), { code: { lang: 'python', snippet: 'from sklearn.model_selection import GridSearchCV\nfrom sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.linear_model import LogisticRegression\n\npipe = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))\ngrid = GridSearchCV(pipe,\n    {"logisticregression__C": [0.01, 0.1, 1, 10]}, cv=5, scoring="f1")\n# grid.fit(X_train, y_train)\n# print(grid.best_params_, grid.best_score_)' }, keyTerms: [{ term: 'GridSearchCV', def: 'Exhaustive CV search over a parameter grid.' }, { term: 'Regularization', def: 'Penalty on complexity to fight overfitting.' }], summary: 'Tune with CV on train, evaluate once on test. Pipeline parameters are named step__param.' }),
          quiz('ml-3-3', 'Checkpoint: model selection', 'Small dataset (800 rows, 60 features), stakeholders need to explain decisions. First model?', ['Deep neural network', 'Random forest with 2000 trees', 'Regularized logistic regression', 'K-nearest neighbors'], 2, 'With more features than rows, regularization matters most; logistic regression is regularized, fast, and its coefficients are directly interpretable. Complex ensembles obscure reasoning and can overfit small data.'),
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
    weeks: 12, hours: 48,
    audience: 'Learners with Python, linear algebra and ML basics, aiming at modern AI engineering.',
    skills: ['PyTorch', 'CNNs', 'Attention', 'Training tricks'],
    prerequisites: ['Python', 'Linear algebra', 'ML basics'], objectives: ['Explain and implement backpropagation', 'Train CNNs and understand attention'],
    rating: 4.8, learners: 6120,
    modules: [
      {
        id: 'dl-m1', title: 'Neural Fundamentals',
        lessons: [
          L('dl-1-1', 'A neuron is a weighted vote', 'text', 10, P(
            'A neuron computes a weighted sum of inputs, adds a bias, and applies a non-linear activation. Stacking layers of these composes functions no single layer could represent — the universal approximation theorem. Without non-linearities, depth collapses to one linear map; with them, networks model arbitrary decision boundaries.',
          ), { keyTerms: [{ term: 'Activation', def: 'Non-linearity (ReLU, sigmoid, GELU) enabling composition.' }, { term: 'Bias', def: 'Offset letting the neuron fire without input.' }], summary: 'Weighted sum + bias + non-linearity, stacked deep. The non-linearity is the whole point of depth.' }),
          L('dl-1-2', 'Backpropagation and gradient descent', 'text', 13, P(
            'Training is calculus at scale: a loss function scores wrongness; backpropagation applies the chain rule backwards to assign each weight its share of the blame (its gradient); gradient descent nudges weights against the gradient. Repeat over batches for epochs. The learning rate is the master knob: too high diverges, too low crawls. Modern optimizers (Adam) adapt per-parameter rates with momentum.',
            'Autograd (PyTorch\'s torch.Tensor) computes every gradient automatically — you never derive by hand, but you MUST understand what a gradient means to debug training.',
          ), { keyTerms: [{ term: 'Loss', def: 'Scalar measuring prediction wrongness.' }, { term: 'Gradient', def: 'Direction of steepest loss increase; descend against it.' }, { term: 'Epoch / batch', def: 'One full pass over data / one optimization step\'s slice.' }], misconceptions: [{ wrong: 'Backprop is learning; gradient descent is optional.', right: 'Backprop only COMPUTES gradients; gradient descent USES them. Both are needed, and neither is optional.' }], summary: 'Loss → gradients (chain rule) → step against them. Autograd does the math; you own the learning rate.' }),
          L('dl-1-3', 'Your first network in PyTorch', 'code', 14, P(
            'The PyTorch loop: forward pass, compute loss, zero gradients, backward, step. Five lines that train anything. nn.Module defines layers; optimizers own the step; loss functions compare predictions to truth.',
          ), { code: { lang: 'python', snippet: 'import torch\nimport torch.nn as nn\n\nmodel = nn.Sequential(nn.Linear(10, 64), nn.ReLU(), nn.Linear(64, 1))\nopt = torch.optim.Adam(model.parameters(), lr=1e-3)\nloss_fn = nn.MSELoss()\n\n# X, y = ...  (your data as tensors)\n# for epoch in range(100):\n#     pred = model(X)            # forward\n#     loss = loss_fn(pred, y)  # measure\n#     opt.zero_grad()          # clear old gradients\n#     loss.backward()          # backprop\n#     opt.step()               # update weights\n#     print(epoch, loss.item())' }, keyTerms: [{ term: 'zero_grad', def: 'Gradients accumulate; clear before backward.' }], summary: 'forward → loss → zero_grad → backward → step. The loop you will write a thousand times.' }),
          quiz('dl-1-4', 'Checkpoint: training', 'Why must gradients be zeroed before each backward()?', ['To save memory', 'PyTorch accumulates gradients by default; without zeroing each batch\'s gradient adds to the previous one', 'To reset the learning rate', 'To reinitialize weights'], 1, 'Accumulation is a feature (useful for large batches split across steps), so the default adds. Forgetting zero_grad() makes each step optimize a running sum of old and new gradients — the most common PyTorch bug.'),
        ],
      },
      {
        id: 'dl-m2', title: 'Vision & Sequence Models',
        lessons: [
          L('dl-2-1', 'CNNs: learning to see', 'text', 12, P(
            'Convolutional layers slide small learned filters across an image, detecting local patterns (edges → textures → parts → objects) with far fewer parameters than dense layers, plus translation invariance. Pooling/down-sampling shrinks maps; stacking conv blocks deep with residual connections (ResNet) made 100+ layer networks trainable — the skip connection lets gradients flow past a block unchanged.',
          ), { keyTerms: [{ term: 'Convolution', def: 'Learned filter slid across the input, sharing weights everywhere.' }, { term: 'Residual connection', def: 'Skip path adding input to output; stabilizes deep nets.' }, { term: 'Receptive field', def: 'Input region a neuron can see — grows with depth.' }], summary: 'Local filters + weight sharing + residuals = networks that see hierarchically and train deeply.' }),
          L('dl-2-2', 'Transformers and attention', 'text', 14, P(
            'Attention lets each token look at every other token and decide what matters: queries ask, keys advertise, values deliver, softmax normalizes the weights. Multi-head attention runs several of these in parallel, capturing different relationship types. Stacking attention + feedforward blocks with residual links and layer norm gives the transformer — parallelizable across sequence length (unlike RNNs), which is why it scales and why every modern LLM is one.',
            'Positional encodings inject order information, since attention itself is permutation-invariant.',
          ), { keyTerms: [{ term: 'Self-attention', def: 'Tokens attending to other tokens in the same sequence.' }, { term: 'Multi-head', def: 'Parallel attention with different learned projections.' }, { term: 'Softmax', def: 'Normalizes scores into attention weights summing to 1.' }], misconceptions: [{ wrong: 'Attention understands meaning like humans do.', right: 'Attention is learned weighted averaging of value vectors — powerful geometry, not comprehension. It models statistical patterns of language use.' }], summary: 'Q·K scoring, softmax weighting, V averaging — parallel and scalable. Positions must be added; attention is order-blind alone.' }),
          quiz('dl-2-3', 'Checkpoint: architectures', 'Why do transformers train faster than RNNs on long sequences?', ['They have fewer parameters', 'Attention processes all positions in parallel; RNNs step sequentially', 'They do not need gradients', 'They use smaller batches'], 1, 'RNNs must process token t before t+1 — a serial chain. Attention compares all pairs in one parallel matrix operation, exploiting GPUs fully. This parallelism is why transformers dominate at scale.'),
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
    weeks: 10, hours: 40,
    audience: 'Learners aiming at LLM-era NLP: embeddings, transformers, RAG and fine-tuning.',
    skills: ['Transformers', 'Embeddings', 'RAG', 'Fine-tuning'],
    prerequisites: ['Python', 'ML basics'], objectives: ['Explain how attention processes text', 'Build a retrieval-augmented pipeline', 'Fine-tune pretrained models'],
    rating: 4.9, learners: 5670,
    modules: [
      {
        id: 'nlp-m1', title: 'Text as Data',
        lessons: [
          L('nlp-1-1', 'Tokens and embeddings', 'text', 10, P(
            'Language models never see words — they see tokens (subword units like "un", "believe", "able"), mapped to vectors in a learned space. Meaning becomes geometry: similar words land near each other; directions encode relationships ("king − man + woman ≈ queen"). Embeddings are the bridge from discrete symbols to continuous math.',
          ), { keyTerms: [{ term: 'Token', def: 'The model\'s atomic unit of text (often subword).' }, { term: 'Embedding', def: 'Dense vector representing a token\'s learned meaning.' }, { term: 'Vocabulary', def: 'The fixed set of tokens a model recognizes.' }], summary: 'Text → tokens → vectors. All downstream NLP stands on this encoding.' }),
          L('nlp-1-2', 'From bag-of-words to contextual models', 'text', 11, P(
            'The evolution: bag-of-words counts tokens (loses order and meaning); word2vec learns static vectors from context windows; contextual embeddings (BERT, GPT) make a word\'s representation depend on its sentence — "bank" differs in river vs finance. Pretraining on massive text learns grammar, facts and reasoning patterns as byproducts; fine-tuning adapts the general model to your task with small labeled data.',
          ), { keyTerms: [{ term: 'Contextual embedding', def: 'Representation depending on surrounding text.' }, { term: 'Pretraining / fine-tuning', def: 'General learning on huge text / adaptation to a task.' }], summary: 'Counting → static vectors → contextual representations. Pretrain big, fine-tune small.' }),
          quiz('nlp-1-3', 'Checkpoint: embeddings', 'Why do contextual models beat static word2vec on ambiguity?', ['They use larger vocabularies', 'Each token\'s vector depends on its sentence context, disambiguating "bank"', 'They require less data', 'They avoid tokenization'], 1, 'Static embeddings assign one vector per word — "bank" cannot be both river and finance. Contextual models recompute each token\'s representation from its surroundings, so the same word gets different vectors in different sentences.'),
        ],
      },
      {
        id: 'nlp-m2', title: 'Modern NLP Systems',
        lessons: [
          L('nlp-2-1', 'Retrieval-Augmented Generation (RAG)', 'text', 13, P(
            'RAG grounds LLMs in YOUR data: chunk documents, embed chunks into a vector database, embed the user\'s question, retrieve the k nearest chunks, and stuff them into the prompt as context. The model then answers from retrieved evidence instead of parametric memory — reducing hallucination and enabling citation. The levers: chunk size and overlap, embedding model quality, retrieval count k, and reranking.',
          ), { keyTerms: [{ term: 'Vector database', def: 'Stores embeddings with fast similarity search.' }, { term: 'Semantic search', def: 'Matching by meaning (embeddings) instead of keywords.' }, { term: 'Hallucination', def: 'Confident generation of false information.' }], summary: 'Embed → retrieve nearest → prompt with evidence → generate. The standard pattern for LLMs over private documents.' }),
          L('nlp-2-2', 'Prompting, evaluation and fine-tuning', 'text', 12, P(
            'Prompt engineering is specification-writing: role + task + context + format + constraints, with few-shot examples for reliability. Evaluation is harder than it looks — build a golden dataset of (input, expected) pairs and score outputs programmatically (exact match, LLM-as-judge, task metrics). Fine-tune (LoRA adapts only low-rank weight deltas — cheap and effective) when prompting plateaus and you have hundreds-to-thousands of examples; prefer RAG when the model lacks FACTS, fine-tuning when it lacks BEHAVIOR.',
          ), { keyTerms: [{ term: 'Few-shot', def: 'Examples included in the prompt to steer output.' }, { term: 'LoRA', def: 'Low-rank adaptation: fine-tune small delta matrices, not the whole model.' }, { term: 'Golden dataset', def: 'Labeled examples used to measure system quality.' }], summary: 'Prompt for behavior, retrieve for facts, fine-tune for persistent style/skills — and always evaluate on a golden set.' }),
          quiz('nlp-2-3', 'Checkpoint: RAG vs fine-tune', 'Your support chatbot gives wrong store-opening hours from its internal docs. First fix?', ['Fine-tune on customer-service transcripts', 'Add retrieval over the store-docs with RAG', 'Increase the model size', 'Lower the temperature'], 1, 'The model lacks FACTS, not behavior. RAG injects the correct hours at query time and keeps answers current when hours change. Fine-tuning would bake stale facts into weights and still hallucinate under uncertainty.'),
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
    weeks: 8, hours: 32,
    audience: 'Builders who want to ship LLM-powered features reliably, not just chat with them.',
    skills: ['Prompting', 'Agents', 'Diffusion', 'Evals'],
    prerequisites: ['Python basics'], objectives: ['Engineer reliable prompts', 'Design an agent with tools', 'Evaluate generative outputs honestly'],
    rating: 4.8, learners: 12110,
    modules: [
      {
        id: 'ga-m1', title: 'Prompt Engineering',
        lessons: [
          L('ga-1-1', 'Anatomy of a great prompt', 'text', 9, P(
            'Role + task + context + format + constraints. Great prompts are specifications, not wishes: "You are a careful SQL tutor. Explain the error below to a beginner in 3 short sentences. Use no jargon." beats "explain this". Few-shot examples (2–5 input/output pairs) steer format and tone better than adjectives; constraints beat instructions ("under 50 words" > "be brief").',
          ), { keyTerms: [{ term: 'System prompt', def: 'The standing instruction framing every conversation.' }, { term: 'Few-shot', def: 'Demonstration examples inside the prompt.' }, { term: 'Temperature', def: 'Sampling randomness; low = deterministic, high = creative.' }], summary: 'Specify role, task, context, format, constraints. Examples and measurable limits beat adjectives.' }),
          L('ga-1-2', 'Agents: models with tools', 'text', 13, P(
            'An agent loops: the model decides to call a tool (search, calculator, database, code runner), the tool returns a result, the model reasons over it and acts again — until it produces a final answer. The design decisions: which tools exist (descriptions are the interface — a vague tool description is a broken API), how many loop steps to allow, and how to verify results (deterministic tools beat the model\'s arithmetic). Guardrails: cap iterations, log every call, validate tool arguments.',
          ), { keyTerms: [{ term: 'Tool calling / function calling', def: 'Model emits structured calls the runtime executes.' }, { term: 'ReAct loop', def: 'Reason → act → observe, repeated.' }], summary: 'Agents = model + tools + a loop. Tool descriptions and step limits determine whether they work.' }),
          quiz('ga-1-3', 'Checkpoint: reliability', 'Which most improves a summarization prompt\'s consistency?', ['A higher temperature', 'Asking politely', 'Providing 2 example summaries of the desired style and length', 'Making the prompt longer'], 2, 'Few-shot examples pin down the expected shape concretely — length, tone, structure. Length and politeness add little; higher temperature adds variance, the opposite of consistency.'),
        ],
      },
      {
        id: 'ga-m2', title: 'Diffusion & Production Evals',
        lessons: [
          L('ga-2-1', 'How diffusion models generate images', 'text', 12, P(
            'Diffusion learns to reverse a corruption process: train by adding noise to images until pure static, then teach a network to predict and remove the noise step by step. Generation starts from random noise and denoises gradually toward a prompt-guided target (text conditioning via cross-attention, like NLP\'s transformers). Guidance scale trades prompt fidelity against diversity; the scheduler controls step count and detail.',
          ), { keyTerms: [{ term: 'Forward diffusion', def: 'Progressively adding noise to training images.' }, { term: 'Denoising', def: 'The learned reverse process that generates.' }, { term: 'Guidance scale', def: 'How strongly the prompt steers generation.' }], summary: 'Learn to un-noise; generate by denoising from static, steered by text. Same attention machinery as language.' }),
          L('ga-2-2', 'Evaluating what cannot be unit-tested', 'text', 12, P(
            'Generative outputs are non-deterministic — so evaluation is statistical. Build eval sets (50–200 representative prompts with reference answers), define rubrics (accuracy, faithfulness, format, tone), score with a mix of deterministic checks (schema validation, string rules) and model-graded rubrics with a stronger judge, then track pass rates across prompt/model versions. Red-team deliberately: adversarial inputs, injection attempts, off-topic probes. Ship behind the eval numbers, not the demo vibes.',
          ), { keyTerms: [{ term: 'Eval harness', def: 'Dataset + rubric + scorer producing repeatable scores.' }, { term: 'Red-teaming', def: 'Probing for failure modes before users find them.' }], summary: 'Statistical evaluation on curated sets, deterministic checks first, model-judged rubrics second, red-team always.' }),
          quiz('ga-2-3', 'Checkpoint: evals', 'Why can\'t you evaluate an LLM feature with 5 manual test prompts?', ['LLMs refuse to answer test prompts', 'Non-determinism means single examples measure luck, not quality — you need statistically meaningful sample sizes', 'APIs do not allow testing', 'Prompts are confidential'], 1, 'One output is one sample from a distribution. Five prompts carry no statistical power; 50–200 graded examples begin to. Track pass RATES across versions, not individual vibes.'),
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
    weeks: 12, hours: 48,
    audience: 'Engineers responsible for AI systems that must stay up, stay honest and stay affordable.',
    skills: ['MLOps', 'Evaluation', 'Monitoring', 'Cost control'],
    prerequisites: ['ML basics', 'Python'], objectives: ['Design a production ML pipeline', 'Evaluate and monitor LLM systems in production'],
    rating: 4.7, learners: 3980,
    modules: [
      {
        id: 'aie-m1', title: 'Beyond the Notebook',
        lessons: [
          L('aie-1-1', 'Why 87% of models never ship', 'text', 10, P(
            'A notebook is a lab; production is a factory. Shipping requires reproducible pipelines (versioned data, code, configs), automated evaluation, monitoring and a rollback plan. The gap is engineering, not modeling: data drift silently degrades models, retraining pipelines break, and nobody wrote down how the model was trained.',
          ), { keyTerms: [{ term: 'MLOps', def: 'Engineering discipline for production ML systems.' }, { term: 'Drift', def: 'Input or concept distribution changing over time.' }], summary: 'Notebooks explore; pipelines, evals and monitoring deliver.' }),
          L('aie-1-2', 'The production ML pipeline', 'text', 13, P(
            'The reference architecture: data validation → training (tracked experiments: MLflow/Weights&Biases) → evaluation gates (metrics must beat the champion) → model registry (versioned artifacts) → deployment (canary: 1% of traffic first) → monitoring (input drift, prediction distribution, business KPIs, latency/cost) → retraining triggers. Every stage is versioned and reversible; the registry is the single source of truth about what runs where.',
          ), { keyTerms: [{ term: 'Canary deploy', def: 'Route a small traffic slice first; widen on health.' }, { term: 'Model registry', def: 'Versioned model store linking artifact ↔ metrics ↔ stage.' }, { term: 'Shadow mode', def: 'New model scores traffic without serving answers — zero-risk comparison.' }], summary: 'Validate → train → gate → register → canary → monitor → retrain. Reversibility is a feature, not a luxury.' }),
          quiz('aie-1-3', 'Checkpoint: deployment', 'Why deploy a new model in shadow mode before switching traffic?', ['It trains faster', 'It evaluates on real production traffic with zero user impact, catching distribution surprises before they hurt anyone', 'It reduces inference cost', 'It is required by law'], 1, 'Offline test sets age; production traffic reveals reality. Shadow scoring measures the new model against live inputs without risking a single user experience — the cheapest insurance in ML engineering.'),
        ],
      },
      {
        id: 'aie-m2', title: 'Operating LLM Systems',
        lessons: [
          L('aie-2-1', 'Observability for non-deterministic systems', 'text', 12, P(
            'Log every request: prompt, retrieved context, output, latency, token counts, cost, user feedback. Traces show the agent loop step by step; dashboards track quality proxies (refusal rate, formatting failures, escalation rate) alongside costs. Because outputs vary, aggregate over windows: a 2% format-failure rate on Tuesday is a signal; one bad answer is noise. Feedback loops (thumbs, edits, downstream conversions) become tomorrow\'s eval set.',
          ), { keyTerms: [{ term: 'Trace', def: 'Full record of one request across all steps/tools.' }, { term: 'Quality proxy', def: 'Observable metric standing in for answer quality.' }], summary: 'Log everything, trace the loop, watch rates not incidents, harvest feedback into evals.' }),
          L('aie-2-2', 'Cost, latency and the economics of tokens', 'text', 12, P(
            'Tokens are the unit of both cost and latency. Levers: model routing (cheap model for easy requests, expensive for hard — classify first), caching (identical/similar prompts skip inference), context discipline (every retrieved chunk costs on every call), and batching. The architecture insight: an LLM call is a metered API like any cloud resource — budgets, quotas and alerts belong in the system from day one.',
          ), { keyTerms: [{ term: 'Model routing', def: 'Directing requests to the cheapest adequate model.' }, { term: 'Semantic cache', def: 'Reuse answers for similar prior questions.' }], summary: 'Route by difficulty, cache aggressively, budget tokens like cloud spend. Economics is part of the system design.' }),
          quiz('aie-2-3', 'Checkpoint: operations', 'Your LLM feature works but costs 5× budget at scale. First lever?', ['Switch everything to the flagship model', 'Route easy requests to a smaller model and cache repeated queries', 'Shorten the system prompt by removing constraints', 'Reduce logging'], 1, 'Model routing + caching attack the dominant costs (token volume × model price) without touching quality for hard cases. Removing constraints degrades the product; the flagship model is the expensive half of the bill.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'web-dev', title: 'Web Development', tagline: 'Build modern websites',
    description: 'HTML to React, APIs and deployment — ship fast, accessible, production-ready web apps.',
    level: 'Beginner', tone: 'blue', icon: 'Globe',
    instructor: { name: 'Prof. Marcus Hale', role: 'Web Engineering Lead', bio: 'Ships web products used by thousands of students.' },
    weeks: 10, hours: 40,
    audience: 'Beginners who want to build real, deployed, interactive websites.',
    skills: ['HTML/CSS', 'JavaScript', 'React', 'Deployment'],
    prerequisites: ['None'], objectives: ['Structure and style responsive pages', 'Build interactive UIs with React', 'Connect frontends to APIs and deploy'],
    rating: 4.8, learners: 15420,
    modules: [
      {
        id: 'wd-m1', title: 'The Web Platform',
        lessons: [
          L('wd-1-1', 'How the web actually works', 'text', 9, P(
            'A browser requests a URL over HTTP; a server answers with HTML (structure), CSS (style) and JavaScript (behavior); the browser paints pixels. Every web technology refines that round trip. The devtools Network tab shows every request — the single most educational view in web development.',
          ), { keyTerms: [{ term: 'HTTP request/response', def: 'The browser↔server conversation fetching resources.' }, { term: 'DOM', def: 'The browser\'s live tree representation of the page.' }], summary: 'Request → HTML/CSS/JS → render. Devtools makes it visible.' }),
          L('wd-1-2', 'HTML structure and CSS styling', 'code', 12, P(
            'HTML is semantic structure: header, nav, main, article, footer — tags describe meaning, not looks. CSS styles via selectors: element, .class, #id; the box model (content → padding → border → margin) explains every layout question; flexbox arranges a row or column, grid arranges two dimensions. Responsive design starts with fluid widths and media queries.',
          ), { code: { lang: 'html', snippet: '<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    .card {\n      display: flex; gap: 12px;\n      padding: 16px; border-radius: 12px;\n      background: #f5f3ff;\n    }\n    @media (max-width: 600px) {\n      .card { flex-direction: column; }\n    }\n  </style>\n</head>\n<body>\n  <main class="card">\n    <h1>Hello, web!</h1>\n    <p>Structure in HTML, style in CSS.</p>\n  </main>\n</body>\n</html>' }, keyTerms: [{ term: 'Flexbox / Grid', def: 'One-dimensional / two-dimensional layout systems.' }, { term: 'Media query', def: 'Applies styles per viewport size.' }], summary: 'Semantic HTML + box model + flex/grid + media queries = responsive pages.' }),
          quiz('wd-1-3', 'Checkpoint: the platform', 'Why is semantic HTML (<nav>, <main>) preferred over generic <div>s everywhere?', ['It renders faster', 'Accessibility tools, SEO and other developers all understand the structure', 'div is deprecated', 'It uses less memory'], 1, 'Semantics communicate structure to screen readers, search engines and teammates. <div> communicates nothing — it is a styling hook, not structure.'),
        ],
      },
      {
        id: 'wd-m2', title: 'JavaScript & React',
        lessons: [
          L('wd-2-1', 'JavaScript essentials for React', 'text', 12, P(
            'The browser language: variables (const/let), functions, arrays and objects with their methods (map/filter/reduce power everything), template literals, destructuring, and async/await for API calls. The DOM API (document.querySelector, addEventListener) manipulates pages directly — the raw layer React replaces with declarative state.',
          ), { code: { lang: 'javascript', snippet: 'const scores = [88, 45, 92];\nconst passing = scores.filter(s => s >= 60).map(s => s + 5);\nconsole.log(passing);   // [93, 97]\n\nasync function loadUser() {\n  const res = await fetch("https://api.example.com/user/1");\n  const user = await res.json();\n  console.log(user.name);\n}' }, keyTerms: [{ term: 'map / filter', def: 'Transform / select array items immutably.' }, { term: 'async/await', def: 'Readable asynchronous code over promises.' }], summary: 'Arrays methods + async/await are 90% of practical JS. Fetch gets data; promises carry it.' }),
          L('wd-2-2', 'React: UI as a function of state', 'text', 13, P(
            'React\'s core idea: describe the UI as a function of state — when state changes, the UI re-renders automatically; you never touch the DOM by hand. Components are functions returning JSX; useState declares reactive state; props pass data down; keys keep lists consistent. Events: onClick etc. call setState. The mental model replaces imperative step-by-step DOM surgery with declarative what-it-should-look-like.',
            'The ecosystem around it: Vite (instant dev server), React Router (pages), Tailwind (utility styling) — the exact stack this platform is built on.',
          ), { keyTerms: [{ term: 'Component', def: 'Reusable UI function returning JSX.' }, { term: 'State / props', def: 'Internal reactive data / data passed from parent.' }, { term: 'JSX', def: 'HTML-like syntax inside JavaScript.' }], misconceptions: [{ wrong: 'React manipulates the DOM faster than vanilla JS.', right: 'React batches updates through a virtual DOM and reconciliation — its win is predictability and composition, not raw speed.' }], summary: 'UI = f(state). Components + props + state; the framework owns the DOM, you own the description.' }),
          L('wd-2-3', 'Your first React component', 'code', 14, P(
            'A complete mental model in 15 lines: state holds the data, the component describes the UI from it, events update state, React re-renders. This counter is the "hello world" that contains the whole framework.',
          ), { code: { lang: 'jsx', snippet: 'import { useState } from "react";\n\nexport default function Counter() {\n  const [count, setCount] = useState(0);\n  return (\n    <div className="card">\n      <p>You clicked {count} times</p>\n      <button onClick={() => setCount(count + 1)}>\n        Increment\n      </button>\n      <button onClick={() => setCount(0)}>Reset</button>\n    </div>\n  );\n}' }, keyTerms: [{ term: 'useState', def: 'Hook declaring reactive state; returns [value, setter].' }], summary: 'State → UI → event → setState → re-render. Everything else is elaboration.' }),
          quiz('wd-2-4', 'Checkpoint: React', 'In React, what is the correct way to update a counter shown on screen?', ['document.querySelector("p").textContent = count + 1', 'Call the state setter returned by useState — React re-renders the component', 'Reload the page with the new value in the URL', 'Mutate the state variable directly'], 1, 'Direct DOM edits and direct mutation bypass React\'s rendering model — the screen and state desynchronize. The setter triggers a re-render where the UI is recomputed from the new state.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'oop', title: 'Object-Oriented Programming', tagline: 'Model the world in code',
    description: 'Classes, objects, inheritance and composition — design Python programs that scale.',
    level: 'Intermediate', tone: 'purple', icon: 'Network',
    instructor: { name: 'Dr. Chen Wei', role: 'Senior Lecturer, Computer Science', bio: '10+ years teaching programming to university freshmen.' },
    weeks: 6, hours: 24,
    audience: 'Students who finished Python fundamentals and want to design larger programs.',
    skills: ['Classes', 'Inheritance', 'Encapsulation', 'Composition'],
    prerequisites: ['Python basics'], objectives: ['Design classes with clear responsibilities', 'Apply inheritance and composition appropriately', 'Enforce invariants with encapsulation'],
    rating: 4.6, learners: 5310,
    modules: [
      {
        id: 'oop-m1', title: 'Classes & Objects',
        lessons: [
          L('oop-1-1', 'Your first class', 'code', 11, P(
            'A class is a blueprint; an object is a thing built from it. __init__ runs at construction; self carries each object\'s data; methods are behavior operating on self. The payoff: behavior lives beside its data, so account.withdraw(50) is unambiguous about what changes.',
          ), { code: { lang: 'python', snippet: 'class Student:\n    def __init__(self, name, xp=0):\n        self.name = name\n        self.xp = xp\n    def level(self):\n        return self.xp // 300 + 1\n\nada = Student("Ada", 750)\nprint(ada.name, "is level", ada.level())' }, keyTerms: [{ term: 'self', def: 'The instance itself, passed as first method argument.' }], summary: 'Blueprint + instances. self holds data; methods operate on it.' }),
          L('oop-1-2', 'Class vs instance attributes', 'text', 10, P(
            'Instance attributes (self.x) are per-object; class attributes are shared by all instances — change the class attribute and every object sees it. Mutable class attributes are the classic trap: a list defined at class level is shared, so one object\'s append appears on all. Declare all instance state in __init__.',
          ), { misconceptions: [{ wrong: 'Class attributes are copied per instance.', right: 'They live once on the class; instances read through to it. Mutation through one name mutates the shared object.' }], summary: 'Per-object state → __init__; shared constants → class attributes.' }),
          quiz('oop-1-3', 'Checkpoint: identity', 'class Counter: count = 0 — then a.count += 1 on instance a. What happens?', ['Every instance\'s count becomes 1', 'a gets its OWN count attribute shadowing the class one; other instances still see 0', 'SyntaxError', 'All instances share the incremented value'], 1, 'a.count += 1 reads the class attribute then ASSIGNS an instance attribute — shadowing, not mutation. Mutating in place (a.count.append(x) on a list) WOULD affect everyone. Assignment shadows; mutation shares.'),
        ],
      },
      {
        id: 'oop-m2', title: 'Inheritance, Encapsulation & Composition',
        lessons: [
          L('oop-2-1', 'Inheritance done right', 'text', 12, P(
            'Subclass when the child genuinely IS-A parent: VIPStudent is a Student. Override for same-call-different-behavior; super() to extend rather than replace. The IS-A test protects you: inherit for specialization, compose for reuse. Deep hierarchies are rigid and dreaded — modern Python favors flat hierarchies and duck typing ("if it quacks…").',
          ), { keyTerms: [{ term: 'Override', def: 'Redefining an inherited method.' }, { term: 'super()', def: 'Parent access from the subclass.' }], summary: 'IS-A → inheritance; reuse → composition. Keep hierarchies shallow.' }),
          L('oop-2-2', 'Encapsulation and properties', 'code', 12, P(
            'Protect invariants (balance ≥ 0) by funneling mutation through validating methods. Python\'s convention: _internal names, @property for controlled attribute-style access with a validating setter.',
          ), { code: { lang: 'python', snippet: 'class Account:\n    def __init__(self, balance=0):\n        self._balance = balance\n\n    @property\n    def balance(self):\n        return self._balance\n\n    @balance.setter\n    def balance(self, value):\n        if value < 0:\n            raise ValueError("balance cannot be negative")\n        self._balance = value\n\nacc = Account(100)\nacc.balance = 50\nprint(acc.balance)      # 50\n# acc.balance = -10     # ValueError — invariant enforced' }, keyTerms: [{ term: '@property', def: 'Method exposed as attribute-style access.' }, { term: 'Invariant', def: 'A rule that must always hold.' }], summary: '_internal + @property = controlled access so invalid states are unrepresentable.' }),
          L('oop-2-3', 'Composition: assemble, don\'t inherit', 'text', 11, P(
            'Composition builds classes that CONTAIN other objects: a Team has Students; a Car has an Engine. The container delegates to its parts. Where inheritance freezes a family tree at design time, composition wires parts at construction time — swappable, testable, flexible. Design guideline reaching for inheritance: try composition first; you will be right 80% of the time.',
          ), { keyTerms: [{ term: 'Composition', def: 'Building objects from contained parts; delegation over inheritance.' }, { term: 'Delegation', def: 'Forwarding a call to a contained object.' }], summary: 'Contain parts, delegate behavior. Composition is the default; inheritance is the special case.' }),
          quiz('oop-2-4', 'Checkpoint: design', 'A Game class needs enemy behavior that will vary per level. Better design?', ['One giant Enemy class with if/level logic', 'Composition: Game holds enemy objects behind a common interface; levels supply different ones', 'Inherit Game from an EnemyFactory', 'Global functions'], 1, 'Varying behavior supplied by swappable parts = composition with polymorphism. One class with level-conditionals becomes a maintenance knot; globals and deep inheritance both hard-wire what should be flexible.'),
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
    weeks: 8, hours: 32,
    audience: 'Learners who want to read the math inside ML papers without a full math degree.',
    skills: ['Vectors', 'Matrices', 'Derivatives', 'Probability'],
    prerequisites: ['High-school algebra'], objectives: ['Read matrix notation fluently', 'Understand gradients and why they train models', 'Reason about uncertainty quantitatively'],
    rating: 4.6, learners: 4480,
    modules: [
      {
        id: 'mai-m1', title: 'Vectors & Matrices',
        lessons: [
          L('mai-1-1', 'Why AI is linear algebra', 'text', 9, P(
            'A dataset is a matrix (rows = examples, columns = features); a model layer is a matrix multiply; an embedding is a vector. Shapes, not symbols, are what you read: (n × d) @ (d × k) → (n × k). Data as arrays makes every neural-network diagram readable.',
          ), { keyTerms: [{ term: 'Dot product', def: 'Sum of elementwise products; measures alignment.' }, { term: 'Matrix multiply', def: 'Rows × columns producing combined transformations.' }], summary: 'Learn the shapes and the dot product; 90% of DL notation opens up.' }),
          L('mai-1-2', 'Vectors as geometry', 'text', 10, P(
            'A vector is an arrow or a point; its length (norm) and direction matter more than coordinates. Normalizing to unit length makes comparisons fair. Similarity between embeddings IS cosine similarity: cos θ = 1 identical, 0 unrelated, −1 opposite — the math behind "find similar documents".',
          ), { keyTerms: [{ term: 'Norm', def: 'Vector length; Euclidean = square root of sum of squares.' }, { term: 'Cosine similarity', def: 'Dot product over norms; angle-based comparison.' }], summary: 'Vectors are geometry; cosine similarity compares direction independent of magnitude.' }),
          quiz('mai-1-3', 'Checkpoint: shapes', 'X is (1000 × 50), W is (50 × 10). XW is…?', ['Undefined', '(1000 × 10)', '(50 × 50)', '(10 × 1000)'], 1, 'Inner dimensions must match (50) and drop out: (1000 × 50) @ (50 × 10) → (1000 × 10). 1000 examples, each mapped to 10 outputs — exactly one layer of a neural net.'),
        ],
      },
      {
        id: 'mai-m2', title: 'Calculus & Probability',
        lessons: [
          L('mai-2-1', 'Derivatives and gradients', 'text', 12, P(
            'A derivative measures sensitivity: how much output changes when an input wiggles. A gradient is the vector of partial derivatives — the direction of steepest ascent. Training minimizes loss by stepping AGAINST the gradient. The chain rule (compose sensitivities) is backpropagation\'s entire mathematical content. You never hand-compute these — autograd does — but "the gradient points uphill, so we walk downhill" is the sentence that makes deep learning legible.',
          ), { keyTerms: [{ term: 'Partial derivative', def: 'Sensitivity to one variable, others held fixed.' }, { term: 'Gradient descent', def: 'Iterating small steps against the gradient.' }], summary: 'Derivatives measure sensitivity; gradients point uphill; training descends. The chain rule connects layers.' }),
          L('mai-2-2', 'Probability the way AI uses it', 'text', 12, P(
            'Three ideas do the work: probability distributions assign likelihoods (a classifier\'s softmax IS a distribution over classes); conditional probability updates beliefs with evidence — Bayes\' rule: posterior ∝ likelihood × prior; and expectation averages outcomes weighted by likelihood (the loss functions you minimize are expectations over data). Uncertainty is not a bug but information: calibrated probabilities let systems abstain wisely.',
          ), { keyTerms: [{ term: 'Softmax', def: 'Converts scores into a probability distribution.' }, { term: 'Bayes\' rule', def: 'Posterior ∝ likelihood × prior — updating with evidence.' }, { term: 'Expectation', def: 'Probability-weighted average.' }], summary: 'Distributions quantify uncertainty; Bayes updates; expectation is what learning minimizes. Three ideas, whole toolbox.' }),
          quiz('mai-2-3', 'Checkpoint: Bayes', 'A disease affects 1% of people. A 99%-accurate test comes back positive. Roughly what is the probability the person is sick?', ['99%', '90%', 'About 50%', '1%'], 2, 'Bayes: 99 true positives vs 99 false positives (1% of the 99% healthy) — roughly 50/50. Base rates dominate rare events; this is why screening needs confirmation tests and why "99% accurate" is not the number you think.'),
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
    weeks: 6, hours: 24,
    audience: 'Practitioners who need to test claims and quantify uncertainty without statistical theater.',
    skills: ['Distributions', 'Hypothesis tests', 'Confidence intervals', 'Regression'],
    prerequisites: ['Basic Python'], objectives: ['Choose the right test for a question', 'Quantify uncertainty honestly', 'Avoid the classic statistical traps'],
    rating: 4.5, learners: 3940,
    modules: [
      {
        id: 'sd-m1', title: 'Thinking in Distributions',
        lessons: [
          L('sd-1-1', 'The normal distribution and friends', 'text', 10, P(
            'Many small independent effects sum to the bell curve — that is the central limit theorem, and why normality appears everywhere from measurement error to test scores. Mean and standard deviation fully describe it: 68% of data within 1σ, 95% within 2. Skewed data (incomes, wait times) is not normal — summarize it with median and quartiles instead of mean/SD.',
          ), { keyTerms: [{ term: 'Central limit theorem', def: 'Sums of many small effects tend to Gaussian.' }, { term: 'Standard deviation σ', def: 'Typical distance from the mean.' }], summary: 'Symmetric data → mean/SD + normal tools; skewed data → median/IQR + nonparametric tools. Choose per shape, not habit.' }),
          L('sd-1-2', 'Samples, sampling bias and the law of large numbers', 'text', 10, P(
            'We almost never see populations — only samples, and biased samples produce confident nonsense (the 1936 Literary Digest polled car owners and called the election wrong by a landslide). Random sampling, adequate size, and asking "who is MISSING from this data?" guard inference. The law of large numbers says sample means converge to the true mean as n grows — which is why polls of 1000 can estimate millions, and why "small sample + big claim" is a red flag.',
          ), { keyTerms: [{ term: 'Sampling bias', def: 'Systematic exclusion distorting a sample.' }, { term: 'Law of large numbers', def: 'Sample statistics converge with more data.' }], summary: 'Inference is only as good as the sample. Ask who is missing before computing anything.' }),
          quiz('sd-1-3', 'Checkpoint: summaries', 'Household income data is strongly right-skewed. Best summary?', ['Mean and standard deviation', 'Median and interquartile range', 'Mode only', 'The maximum'], 1, 'Skew pulls the mean far above a typical household; the median resists outlier drag. IQR describes the middle 50% robustly. Mean/SD are the wrong tools for skewed shapes.'),
        ],
      },
      {
        id: 'sd-m2', title: 'Hypothesis Testing & Regression',
        lessons: [
          L('sd-2-1', 'Hypothesis tests without the ritual', 'text', 13, P(
            'A hypothesis test asks "is this difference bigger than chance would produce?" Frame H₀ (no effect), compute a p-value (probability of data this extreme IF H₀ were true), and compare to α (commonly 0.05). The correct reading: a small p-value means "surprising under the null", NOT "the effect is big" or "H₀ is false with probability p". Choose the test by data shape: t-test for means, chi-square for counts, Mann-Whitney for skewed, and always check practical significance — with huge n, trivial effects become "significant".',
          ), { keyTerms: [{ term: 'p-value', def: 'P(data this extreme | null true).' }, { term: 'Statistical vs practical significance', def: 'Detectable vs worth caring about.' }], misconceptions: [{ wrong: 'p = 0.04 means 4% chance the null is true.', right: 'It means: IF the null were true, 4% of studies would see results at least this extreme. The probability statement is about the data, given the null — never about the null, given the data.' }], summary: 'p-values measure surprise under the null, not truth probability. Pair every test with an effect size and a practical question.' }),
          L('sd-2-2', 'Confidence intervals and linear regression', 'text', 12, P(
            'A 95% confidence interval is the range of plausible values for the true parameter: narrower with more data, wider with more spread. Report intervals, not just p-values — they show effect SIZE. Linear regression models outcomes as a weighted sum of features: the coefficients are per-unit effects ("each study hour +2.3 points"), R² measures fit, and residual plots diagnose non-linearity. Correlation is not causation: confounders (ice cream ↔ drowning via summer) produce real correlations with zero causal link — only randomized assignment breaks that knot.',
          ), { keyTerms: [{ term: 'Confidence interval', def: 'Plausible range for a true parameter.' }, { term: 'R²', def: 'Share of variance the model explains.' }, { term: 'Confounder', def: 'A hidden variable driving both observed variables.' }], summary: 'Intervals beat p-values; coefficients beat vibes. Regression describes association — causation needs randomization.' }),
          quiz('sd-2-3', 'Checkpoint: regression', 'A study finds towns with more storks have more births (r = 0.9). Conclusion?', ['Storks deliver babies', 'Regression proves causation', 'A confounder (rural vs urban size) likely drives both', 'The correlation must be spurious error'], 2, 'Strong correlation, zero causation — town SIZE (rural areas) drives both stork populations and birth counts. This is the confounder pattern: whenever correlation tempts a causal story, hunt the third variable.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'data-analysis', title: 'Data Analysis with Python', tagline: 'From raw data to insight',
    description: 'Load, clean, transform and visualize real datasets with pandas — the daily workflow of every data professional.',
    level: 'Intermediate', tone: 'peach', icon: 'PieChart',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'Turned messy hospital data into decisions for a decade; pandas maximalist.' },
    weeks: 6, hours: 26,
    audience: 'Analysts who want the complete pandas workflow from first load to published chart.',
    skills: ['pandas', 'Cleaning', 'GroupBy', 'Visualization'],
    prerequisites: ['Python basics'], objectives: ['Load and inspect any table confidently', 'Clean missing and malformed data deliberately', 'Answer business questions with groupby + charts'],
    rating: 4.7, learners: 9230,
    modules: [
      {
        id: 'da-m1', title: 'The pandas workflow',
        lessons: [
          L('da-1-1', 'DataFrames: tables in Python', 'text', 9, P(
            'A DataFrame is a table: rows of observations, columns of features. Every analysis opens the same way — df.head() to peek, df.info() for types and missingness, df.describe() for distributions. Columns are Series; select with df["col"], filter with boolean masks df[df.age > 30].',
          ), { keyTerms: [{ term: 'DataFrame / Series', def: 'Table / single column.' }, { term: 'Boolean mask', def: 'True/False Series filtering rows.' }], summary: 'head → info → describe. Masks filter, brackets select.' }),
          L('da-1-2', 'Cleaning real-world data', 'code', 13, P(
            'Real data is dirty in predictable ways: missing values (isna/dropna/fillna), wrong types (astype inside try or after stripping), duplicates (drop_duplicates), inconsistent categories (strip/lower). Look before fixing: dropping half your data because of blind dropna() is how analyses go wrong.',
          ), { code: { lang: 'python', snippet: 'import pandas as pd\ndf = pd.DataFrame({"name": ["Ada", "Aya", "Ada", None], "score": ["92", "88", "92", "75"], "hours": [10, 8, 10, 6]})\n\ndf = df.drop_duplicates()\ndf["score"] = df["score"].astype(int)\ndf["name"] = df["name"].fillna("Unknown")\nprint(df)\nprint("Mean score:", df["score"].mean())' }, keyTerms: [{ term: 'dropna / fillna', def: 'Remove / repair missing values.' }, { term: 'astype', def: 'Convert column types.' }], summary: 'Audit first, then drop/ fill/ convert per column. Cleaning choices are analysis decisions.' }),
          quiz('da-1-3', 'Checkpoint: groupby', 'df.groupby("track")["score"].mean() computes…?', ['Mean score across all rows', 'Mean score per track', 'Row count per track', 'Median per track'], 1, 'Split by track, average the score column within each group, combine — split → apply → combine. The single most reused pandas idiom.'),
        ],
      },
      {
        id: 'da-m2', title: 'Aggregation & Visualization',
        lessons: [
          L('da-2-1', 'GroupBy and pivot tables', 'text', 12, P(
            'groupby answers "per category" questions: sales per region, scores per class. Chain aggregations — .agg(["mean", "count"]) for several stats; pivot_table for two-dimensional summaries (region × month). Sort results to make rankings visible: .sort_values(ascending=False). The question determines the pipeline: filter → group → aggregate → sort → head(10).',
          ), { keyTerms: [{ term: 'agg', def: 'Multiple aggregations at once.' }, { term: 'pivot_table', def: 'Two-dimensional grouped summary.' }], summary: 'filter → groupby → agg → sort → head. Read pipelines like the question they answer.' }),
          L('da-2-2', 'Visualization that argues', 'text', 11, P(
            'Pick the chart by question: trend → line, comparison → bar, distribution → histogram, relationship → scatter. matplotlib\'s explicit interface (fig, ax = plt.subplots()) gives control; title charts with the QUESTION they answer ("Which track scores highest?") and annotate the answer. A chart is an argument, not decoration.',
          ), { keyTerms: [{ term: 'Axes interface', def: 'fig, ax = plt.subplots() — the explicit plotting style.' }, { term: 'Distribution', def: 'Histogram shape revealing spread and skew.' }], summary: 'Chart shape follows question; titles state questions; annotations state answers.' }),
          quiz('da-2-3', 'Checkpoint: choosing charts', 'You want to show how exam scores are distributed (many mid-range, few extremes). Choose…', ['Line chart', 'Bar chart of means', 'Histogram', 'Pie chart'], 2, 'Distributions are histogram territory — bin counts across a numeric range reveal spread, skew and outliers. Lines show trends over time; bars compare categories; pies compare parts of a whole (poorly).'),
        ],
      },
    ],
    published: true,
  },
];

// ═══════════════════════════════════════════════ NEW SUBJECTS ═══════════════

export const EXTRA_COURSES: Course[] = [
  {
    id: 'java', title: 'Java Programming', tagline: 'Build enterprise software',
    description: 'From syntax to OOP to the JVM ecosystem — Java, the language of large systems, taught properly from zero.',
    level: 'Beginner', tone: 'sky', icon: 'Code2',
    instructor: { name: 'Dr. Chen Wei', role: 'Senior Lecturer, Computer Science', bio: '10+ years teaching programming to university freshmen.' },
    weeks: 10, hours: 40,
    audience: 'Students targeting enterprise, Android or backend careers; no prior Java needed.',
    skills: ['Java syntax', 'OOP in Java', 'Collections', 'Exceptions', 'Streams'],
    prerequisites: ['Basic programming concepts helpful but not required'], objectives: ['Write idiomatic, typed Java confidently', 'Model problems with classes, interfaces and collections', 'Handle errors and use the standard library'],
    rating: 4.7, learners: 11240,
    modules: [
      {
        id: 'jv-m1', title: 'Java Foundations',
        lessons: [
          L('jv-1-1', 'Hello, Java: syntax and types', 'code', 12, P(
            'Java is statically typed — every variable declares its type, and the compiler catches category errors before runtime. The boilerplate (public class, main) feels heavy today but buys tooling, performance and maintainability that power billions of devices. Primitives (int, double, boolean) vs objects (String, Integer), and String is immutable just like Python\'s.',
          ), { code: { lang: 'java', snippet: 'public class Main {\n    public static void main(String[] args) {\n        String name = "Ada";\n        int score = 95;\n        double average = 88.5;\n        boolean passed = true;\n        System.out.println(name + " scored " + score);\n    }\n}' }, keyTerms: [{ term: 'Static typing', def: 'Types declared and checked at compile time.' }, { term: 'JVM', def: 'The virtual machine running Java bytecode — write once, run anywhere.' }], summary: 'Types declared up front; the compiler is your first test suite. JVM bytecode runs everywhere.' }),
          L('jv-1-2', 'Control flow and arrays', 'text', 11, P(
            'if/else, for, while match every language you know — with braces mandatory and the enhanced for (for (int x : nums)) iterating directly. Arrays have fixed size; ArrayList grows. Methods declare return types and use overloads (same name, different parameters) instead of Python\'s default arguments.',
          ), { keyTerms: [{ term: 'ArrayList', def: 'The resizable, everyday list in Java.' }, { term: 'Method overloading', def: 'Same method name, different parameter types.' }], summary: 'Familiar flow with mandatory types; ArrayList over raw arrays; overloads over defaults.' }),
          quiz('jv-1-3', 'Checkpoint: typing', 'What does Java\'s compiler catch that Python\'s runtime catches only when the line executes?', ['Misspelled variable names always', 'Type mismatches like assigning a String to an int variable', 'Logic errors', 'Null pointer dereferences'], 1, 'Static typing moves an entire error category (type mismatch) from runtime surprises to compile-time refusal. Nulls and logic errors still need tests — typing is not a silver bullet, just a very good one.'),
        ],
      },
      {
        id: 'jv-m2', title: 'OOP and Collections',
        lessons: [
          L('jv-2-1', 'Classes, inheritance and interfaces', 'text', 13, P(
            'Java commits fully to OOP: classes define state + behavior, extends gives single inheritance with super(), and interfaces define contracts a class can fulfill (implements). Java 17+ records cut boilerplate for data carriers. Access modifiers (public/protected/private/package) enforce encapsulation at the language level — Python\'s underscore convention, but with teeth.',
          ), { keyTerms: [{ term: 'Interface', def: 'A contract of methods; classes implement many of them.' }, { term: 'Record', def: 'Immutable data class, auto-generating accessors/equals.' }], summary: 'extends once, implements many. Interfaces are Java\'s composition currency.' }),
          L('jv-2-2', 'Collections, generics and exceptions', 'code', 13, P(
            'The Collections framework: ArrayList (ordered), HashMap (key-value), HashSet (unique), plus Queue/Deque. Generics (<String>) give collections compile-time type safety. Exceptions are checked (must catch or declare: IOException) or unchecked (RuntimeException) — try/catch/finally matches Python\'s model with a declared-contract twist.',
          ), { code: { lang: 'java', snippet: 'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Map<String, Integer> scores = new HashMap<>();\n        scores.put("Ada", 95);\n        scores.put("Aya", 88);\n        scores.merge("Ada", 5, Integer::sum);  // Ada → 100\n        System.out.println(scores.get("Ada"));\n        for (var e : scores.entrySet())\n            System.out.println(e.getKey() + ": " + e.getValue());\n    }\n}' }, keyTerms: [{ term: 'HashMap', def: 'Java\'s dict — key to value, O(1) average.' }, { term: 'Checked exception', def: 'Compiler-enforced handling or declaration.' }], summary: 'Generics make collections type-safe; merge/entrySet are daily tools; checked vs unchecked splits error policy.' }),
          quiz('jv-2-3', 'Checkpoint: interfaces', 'Designing a plugin system where third parties supply implementations. Java feature?', ['Deep class inheritance', 'Interfaces — callers program to the contract, plugins implement it', 'Global static methods', 'Reflection on private fields'], 1, 'Interfaces decouple callers from implementations — the plugin implements PaymentGateway, the host depends only on that interface. Inheritance would couple the plugin to host internals; statics and reflection break encapsulation.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'soft-eng', title: 'Software Engineering', tagline: 'Build software that lasts',
    description: 'Requirements to architecture to testing to delivery — the engineering discipline around code.',
    level: 'Intermediate', tone: 'blue', icon: 'Cpu',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'A decade of shipping, breaking, and repairing production systems.' },
    weeks: 8, hours: 32,
    audience: 'Students and junior developers who can code and want to build software professionally, in teams.',
    skills: ['Requirements', 'Agile process', 'Testing strategy', 'Git workflows', 'Clean design'],
    prerequisites: ['Programming basics in any language'], objectives: ['Turn vague requests into testable requirements', 'Work an agile team workflow', 'Design for change and test for confidence'],
    rating: 4.6, learners: 6840,
    modules: [
      {
        id: 'se-m1', title: 'From Requirements to Plan',
        lessons: [
          L('se-1-1', 'Requirements that can be built', 'text', 11, P(
            'Most project failures are requirements failures: "make it fast" is a wish, "search returns results in under 500 ms at 10k records" is a requirement. Elicit by asking "what does DONE look like?" and "how would we test this?" — testable requirements (acceptance criteria) become the contract between business and builders. User stories (As a student, I want to resume a lesson so that I don\'t lose progress) capture WHO, WHAT, WHY.',
          ), { keyTerms: [{ term: 'Acceptance criteria', def: 'Conditions proving a story is done — the test contract.' }, { term: 'User story', def: 'WHO wants WHAT and WHY, in one sentence.' }], summary: 'If you cannot write the test for a requirement, it is not a requirement yet.' }),
          L('se-1-2', 'Agile, estimation and working software', 'text', 11, P(
            'Agile is a feedback discipline: short iterations (sprints) deliver working software, demos replace documents as truth, and retrospectives tune the process. Estimation uses relative sizing (story points) because humans compare better than they measure. Scope creep meets the backlog — everything is captured, prioritized, and the team builds the top, always. Kanban visualizes flow for maintenance work; Scrum structures product work.',
          ), { keyTerms: [{ term: 'Sprint', def: 'A fixed iteration delivering a planned increment.' }, { term: 'Backlog', def: 'The prioritized queue of all desired work.' }, { term: 'Definition of Done', def: 'The shared quality gate code must pass.' }], summary: 'Short loops, honest demos, visible priorities. Process exists to reduce risk, not to produce paperwork.' }),
          quiz('se-1-3', 'Checkpoint: stories', 'Which is a well-formed user story?', ['Build the login page', 'As a student, I want to log in with my email so that my progress is tied to my account', 'Users should be able to log in quickly', 'Login: implement OAuth2'], 1, 'WHO (student) + WHAT (log in with email) + WHY (progress tied to account). "Build the login page" is a task without a reason; "quickly" is unmeasurable; "implement OAuth2" is a solution masquerading as a need.'),
        ],
      },
      {
        id: 'se-m2', title: 'Quality & Team Workflows',
        lessons: [
          L('se-2-1', 'Testing strategy: the pyramid', 'text', 12, P(
            'Many fast unit tests (isolated functions), fewer integration tests (components together — the seams), very few end-to-end tests (whole flows — slow, brittle, precious). Write tests for BEHAVIOR and edge cases, not to chase coverage numbers: 100% coverage with weak assertions is decoration. Test-driven development — red, green, refactor — gives tests that shape design; regression tests pin every fixed bug.',
          ), { keyTerms: [{ term: 'Test pyramid', def: 'Many unit, fewer integration, few e2e tests.' }, { term: 'Regression test', def: 'Test pinning fixed behavior so bugs cannot return.' }], summary: 'Pyramid shape, behavioral assertions, tests as design feedback — coverage is a compass, not the destination.' }),
          L('se-2-2', 'Git workflows and code review', 'code', 11, P(
            'Trunk-based development with short-lived feature branches is the modern default: branch, small commits, pull request, automated CI runs tests on the merge candidate, a human reviews, squash-merge to main. Reviews are for knowledge-sharing and standards, not gatekeeping — review the code, coach the author, keep feedback about the work. Conventional commits (feat:, fix:) keep history readable and enable automatic changelogs.',
          ), { code: { lang: 'bash', snippet: 'git switch -c feat/lesson-resume\ngit add -A\ngit commit -m "feat: resume last completed lesson"\ngit push -u origin feat/lesson-resume\n# open PR → CI runs tests → review → squash merge → delete branch' }, keyTerms: [{ term: 'CI', def: 'Continuous integration — automated build+test on every change.' }, { term: 'Pull request', def: 'Proposed merge with discussion and review.' }], summary: 'Short branches, automated gates, human review. The merge candidate — not the developer\'s laptop — proves the change.' }),
          quiz('se-2-3', 'Checkpoint: review', 'A teammate\'s PR works but duplicates logic already in utils.py. Best review comment?', ['"This is wrong. Fix it."', '"Nice — this duplicates format_score() from utils.py; could we reuse it so fixes stay in one place?"', 'Approve silently; duplication is fine', 'Rewrite it yourself without comment'], 1, 'Reviews teach and standardize: link to the existing utility, explain WHY (single source of truth), leave the fix with the author. Rejection without reasoning teaches nothing; silent approval fossilizes duplication.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'os', title: 'Operating Systems', tagline: 'What runs beneath your code',
    description: 'Processes, memory, files and concurrency — the layer every program stands on, demystified.',
    level: 'Intermediate', tone: 'purple', icon: 'Cpu',
    instructor: { name: 'Prof. Marcus Hale', role: 'Systems Professor', bio: 'Teaches the machine below the language.' },
    weeks: 10, hours: 40,
    audience: 'CS students who want to understand what their programs actually run on.',
    skills: ['Processes & threads', 'Memory management', 'Scheduling', 'Concurrency primitives', 'File systems'],
    prerequisites: ['Programming basics', 'Computer architecture helpful'], objectives: ['Explain processes vs threads and when each wins', 'Reason about memory: virtual, paging, leaks', 'Coordinate concurrent work without races'],
    rating: 4.6, learners: 5210,
    modules: [
      {
        id: 'os-m1', title: 'Processes & Threads',
        lessons: [
          L('os-1-1', 'Processes, threads and scheduling', 'text', 12, P(
            'A process is a running program with its own memory; a thread is an execution stream INSIDE a process, sharing that memory with sibling threads. Processes are isolated (one crash kills one) but expensive to create and communicate between; threads are cheap and share data freely — which is exactly the danger. The scheduler preempts threads on a timer (time slice), juggling the CPU among hundreds of seemingly-simultaneous tasks. Context switching (saving/restoring state) is the cost of multitasking.',
          ), { keyTerms: [{ term: 'Process', def: 'Isolated program instance with private memory.' }, { term: 'Thread', def: 'Lightweight execution stream sharing process memory.' }, { term: 'Preemption', def: 'Scheduler forcibly switching tasks on a timer.' }], summary: 'Processes isolate; threads share. Choose processes for safety, threads for shared-data speed — and accept the coordination cost.' }),
          L('os-1-2', 'Race conditions, locks and deadlocks', 'text', 13, P(
            'When two threads mutate shared state without coordination, interleavings decide the outcome — count += 1 is three machine steps, and a switch mid-step loses an update: a race condition. Locks (mutexes) make critical sections run one thread at a time; but locks in inconsistent order deadlock (A holds 1 waits 2; B holds 2 waits 1). Strategies: protect ALL shared mutable state, lock in a fixed global order, keep critical sections tiny, prefer immutability. Concurrency bugs are Heisenbugs — they vanish under debugging — so design them out rather than test them out.',
          ), { keyTerms: [{ term: 'Race condition', def: 'Outcome depends on uncontrollable thread timing.' }, { term: 'Mutex / lock', def: 'Mutual exclusion: one thread in the critical section.' }, { term: 'Deadlock', def: 'Threads each holding what the other needs, forever.' }], misconceptions: [{ wrong: 'Adding a lock around everything fixes concurrency.', right: 'Over-locking serializes your threads (killing the speedup) and multiplies deadlock surface. Protect exactly the shared state, briefly, in consistent order.' }], summary: 'Shared mutable state + concurrency = races. Minimal, consistently-ordered locks; immutability where possible.' }),
          quiz('os-1-3', 'Checkpoint: processes vs threads', 'A web server handling 10,000 mostly-idle connections. Best model?', ['One process per connection (10,000 processes)', 'One process with many threads or async I/O handling connections', 'One thread per CPU core, all sequential', 'A single global lock around the network'], 1, 'Idle connections wait on I/O, not CPU — one process (or a few) with threads or an event loop scales far better than process-per-connection, whose memory and context-switch costs explode. Process isolation buys crash-containment you don\'t need for idle waits.'),
        ],
      },
      {
        id: 'os-m2', title: 'Memory & Storage',
        lessons: [
          L('os-2-1', 'Virtual memory and paging', 'text', 12, P(
            'Every process gets a private virtual address space, mapped by the OS to physical memory — the illusion of exclusive ownership, enforced by hardware (the MMU). Memory is managed in fixed-size pages: used pages live in RAM, idle pages get swapped to disk; a reference to an unmapped page faults the OS into action (page fault). Your program sees one contiguous world; underneath it is a table of redirects. This is why "8 GB apps on 16 GB machines" works — until thrashing, when constant paging strangles performance.',
          ), { keyTerms: [{ term: 'Virtual memory', def: 'Per-process private address space, mapped by the OS.' }, { term: 'Page / page fault', def: 'Fixed memory unit / trap resolving an unmapped reference.' }, { term: 'Thrashing', def: 'Spending more time paging than computing.' }], summary: 'Address spaces are illusions maintained by page tables; the OS swaps pages between RAM and disk. The illusion breaks under memory pressure.' }),
          L('os-2-2', 'File systems and I/O', 'text', 11, P(
            'Files are the OS\'s answer to persistent storage: named byte streams organized into directories, with metadata (permissions, timestamps) beside the data. Disk I/O is 10,000× slower than RAM, so layers of caching buffer it; writes may be cached and flushed later — hence journaling file systems record intent first, so a crash mid-write cannot corrupt the tree. The API is tiny: open/read/write/close, with the same patterns Python\'s with-statement automates.',
          ), { keyTerms: [{ term: 'Journaling', def: 'Logging intent before mutation; crash-recoverable.' }, { term: 'Buffer cache', def: 'RAM cache smoothing slow disk access.' }], summary: 'Files are named streams; the OS journals writes and caches reads to hide disk latency.' }),
          quiz('os-2-3', 'Checkpoint: memory', 'Why can two processes both use "address 0x1000" without conflict?', ['They cannot — addresses must be globally unique', 'Virtual memory maps each process\'s addresses to distinct physical pages', 'The compiler renames duplicates', 'Only one process runs at a time'], 1, 'Each process has its own page table translating its virtual addresses to physical memory. 0x1000 in process A and 0x1000 in process B are different physical frames — isolation by indirection, enforced by the MMU.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'networks', title: 'Computer Networks', tagline: 'How data crosses the world',
    description: 'Packets, protocols and the web stack — from wires to HTTP to how the internet really routes your messages.',
    level: 'Intermediate', tone: 'mint', icon: 'Globe',
    instructor: { name: 'Prof. Marcus Hale', role: 'Systems Professor', bio: 'Teaches the machine below the language.' },
    weeks: 8, hours: 32,
    audience: 'Developers who want the network layer to stop being a black box.',
    skills: ['TCP/IP', 'HTTP & DNS', 'Sockets', 'Security basics'],
    prerequisites: ['Programming basics'], objectives: ['Explain the layered internet model', 'Debug connectivity with the right tools', 'Write client-server programs'],
    rating: 4.5, learners: 4890,
    modules: [
      {
        id: 'cn-m1', title: 'How the Internet Works',
        lessons: [
          L('cn-1-1', 'The layered model: packets all the way down', 'text', 12, P(
            'The internet is layers of contracts: Link moves bits across a wire; IP addresses and routes packets (unreliably — best effort, no promises); TCP adds reliability atop IP (ordering, retransmission, flow control); applications (HTTP, DNS) speak their own protocols over TCP/UDP. Every layer trusts the one below without knowing its details — the reason the web could grow on top of everything. Encapsulation wraps each layer\'s header around the data: your HTTP request becomes bytes in a TCP segment in an IP packet in an Ethernet frame.',
          ), { keyTerms: [{ term: 'Encapsulation', def: 'Each layer wraps the data above with its own header.' }, { term: 'Best-effort delivery', def: 'IP delivers what it can; TCP fixes the gaps.' }], summary: 'Layers of contracts: bits → packets → reliable streams → applications. Each layer hides the one below.' }),
          L('cn-1-2', 'DNS, IP addresses and ports', 'text', 11, P(
            'Humans name; machines number. DNS translates names to IP addresses hierarchically (root → .com → example.com), caching aggressively at every level — your browser, OS, ISP. An IP address finds the MACHINE; a port finds the PROGRAM on it (80/443 web, 25 mail, 5432 postgres). A connection is the 4-tuple (client IP, client port, server IP, server port) — one server IP:port happily serves thousands of clients simultaneously.',
          ), { keyTerms: [{ term: 'DNS', def: 'The hierarchical name → address phonebook of the internet.' }, { term: 'Port', def: '16-bit program identifier on a host.' }], summary: 'DNS maps names to IPs, ports disambiguate programs. Connections are identified by four numbers.' }),
          quiz('cn-1-3', 'Checkpoint: layers', 'HTTP "runs on top of" which protocol, and what does that protocol add over IP?', ['UDP; ordering', 'TCP; reliability, ordering and flow control', 'Ethernet; routing', 'DNS; naming'], 1, 'HTTP assumes a reliable, ordered byte stream — exactly TCP\'s contract. IP alone drops, reorders and duplicates packets. DNS is a lookup service, not a transport; UDP is unreliable by design.'),
        ],
      },
      {
        id: 'cn-m2', title: 'HTTP and Building Clients',
        lessons: [
          L('cn-2-1', 'HTTP: the language of the web', 'code', 12, P(
            'HTTP is simple text: a METHOD (GET read, POST create, PUT replace, PATCH update, DELETE remove), a path, headers (metadata like Content-Type and Authorization), and an optional body. The server answers with a status line (200 OK, 301 moved, 404 missing, 500 broken) and its own headers + body. Statelessness means every request carries everything — cookies and tokens are how applications bolt memory onto a forgetful protocol.',
          ), { code: { lang: 'http', snippet: 'GET /api/courses/python-zero HTTP/1.1\nHost: skillquest.dev\nAuthorization: Bearer sk_demo_123\nAccept: application/json\n\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": "python-zero", "title": "Python Programming" }' }, keyTerms: [{ term: 'Statelessness', def: 'No memory between requests; all context travels with each.' }, { term: 'Status code', def: 'Three-digit verdict: 2xx ok, 3xx redirect, 4xx client error, 5xx server error.' }], summary: 'Method + path + headers + body, answered by status + headers + body. Stateless by design.' }),
          L('cn-2-2', 'Sockets: programs talking to programs', 'text', 12, P(
            'A socket is an endpoint for network I/O — the primitive under every library. Server pattern: create → bind (address:port) → listen → accept loop (one socket per client, often one thread per socket) → read/write → close. Clients: create → connect → exchange → close. Every request-response protocol you use, from HTTP to game servers, is this loop with formatting rules. Debugging toolkit: ping (is the host up?), dig/nslookup (name resolution), curl -v (see the whole HTTP exchange), traceroute (where do packets go?).',
          ), { keyTerms: [{ term: 'Socket', def: 'OS-managed endpoint for network I/O.' }, { term: 'bind / listen / accept', def: 'The server lifecycle: claim port, queue, take clients.' }], summary: 'Sockets are the universal I/O primitive; curl -v is the universal debugging lens.' }),
          quiz('cn-2-3', 'Checkpoint: debugging', 'A user reports "site won\'t load". Order the checks from cheapest to most expensive:', ['Reboot the server, check the database, ping the host, curl the URL', 'ping the host → dig the domain → curl -v the URL → check server logs', 'Check server logs, reboot, ping, dig', 'curl the URL, then nothing else matters'], 1, 'Cheapest first: is the machine reachable (ping)? does the name resolve (dig)? does the application answer correctly (curl -v, which shows status/headers/body)? Only then do server logs justify their cost. Rebooting erases the evidence.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'dbs', title: 'Database Systems', tagline: 'Data that outlives programs',
    description: 'Modeling, SQL, indexing and transactions — store, query and protect data like a professional.',
    level: 'Intermediate', tone: 'sky', icon: 'Network',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'A decade of shipping, breaking, and repairing production systems.' },
    weeks: 8, hours: 32,
    audience: 'Developers who need relational design and SQL fluency — the backbone of most applications.',
    skills: ['SQL queries', 'Schema design', 'Indexing', 'Transactions', 'Normalization'],
    prerequisites: ['Programming basics'], objectives: ['Write joins, aggregations and subqueries confidently', 'Design normalized schemas with keys and constraints', 'Use transactions and indexes correctly'],
    rating: 4.7, learners: 7450,
    modules: [
      {
        id: 'db-m1', title: 'SQL & Modeling',
        lessons: [
          L('db-1-1', 'Relational thinking and SELECT', 'code', 13, P(
            'Data lives in tables (relations): rows of the same-shaped records. SQL declares WHAT you want, the engine decides HOW: SELECT columns FROM table WHERE condition GROUP BY key HAVING aggregate-condition ORDER BY col LIMIT n. Joins combine tables on matching keys: INNER keeps matches, LEFT keeps all left rows, and NULL marks the gaps. The mental shift from loops: stop iterating, start describing.',
          ), { code: { lang: 'sql', snippet: '-- Who are our top learners, and how much XP?\nSELECT s.name, SUM(x.amount) AS total_xp\nFROM students s\nJOIN xp_events x ON x.student_id = s.id\nGROUP BY s.name\nHAVING SUM(x.amount) > 500\nORDER BY total_xp DESC\nLIMIT 10;' }, keyTerms: [{ term: 'JOIN', def: 'Combine rows across tables on a key.' }, { term: 'Aggregate', def: 'SUM/COUNT/AVG collapsing groups to one value.' }, { term: 'NULL', def: 'Missing value — never equals anything, use IS NULL.' }], summary: 'Describe, don\'t loop: SELECT…FROM…WHERE…GROUP BY…ORDER BY. Joins stitch tables; NULL needs special care.' }),
          L('db-1-2', 'Keys, constraints and normalization', 'text', 12, P(
            'Primary keys uniquely identify rows (ids, never emails — people change emails); foreign keys reference other tables, and the database ENFORCES them — an order cannot point at a deleted customer. Constraints (NOT NULL, UNIQUE, CHECK) move validation into the storage layer where it cannot be bypassed by a buggy script. Normalization removes redundancy: 1NF atomic values, 2NF full dependence on the key, 3NF no transitive dependencies — in practice: every fact stored once, lookup tables for anything repeated. Denormalize later, deliberately, for measured read speed.',
          ), { keyTerms: [{ term: 'Primary / foreign key', def: 'Row identity / cross-table reference, enforced.' }, { term: 'Normalization', def: 'Storing each fact once to prevent update anomalies.' }], misconceptions: [{ wrong: 'Normalization is academic purity.', right: 'Duplicate data drifts: update a student\'s email in three tables, miss one, and your reports disagree with themselves. Normalization is the database keeping its own story straight.' }], summary: 'Keys enforce identity and relationships; constraints enforce rules; normalization keeps a single source of truth per fact.' }),
          quiz('db-1-3', 'Checkpoint: NULL', 'SELECT COUNT(*) FROM students WHERE email = NULL — what happens?', ['Counts students with missing emails', 'Returns 0 — NULL never equals anything; use IS NULL', 'Syntax error', 'Counts all students'], 1, 'Any comparison with NULL (even NULL = NULL) evaluates to NULL, which filters rows out — silently. The correct test is email IS NULL. This trips up nearly every SQL learner exactly once.'),
        ],
      },
      {
        id: 'db-m2', title: 'Performance & Integrity',
        lessons: [
          L('db-2-1', 'Indexes: the speed dial', 'text', 11, P(
            'An index (typically a B-tree) is a sorted structure letting the engine find rows without scanning everything: O(log n) lookup like a dict. CREATE INDEX on columns you filter/join/order by constantly. Costs: every write updates every index, and each index consumes space — index deliberately, not everywhere. EXPLAIN (or EXPLAIN ANALYZE) shows the query plan: a full table scan on a million rows is your cue to add an index.',
          ), { keyTerms: [{ term: 'B-tree index', def: 'Sorted structure for O(log n) lookups.' }, { term: 'Query plan', def: 'The engine\'s chosen strategy — read it with EXPLAIN.' }, { term: 'Full table scan', def: 'Reading every row — fine at 1k rows, fatal at 100M.' }], summary: 'Index what you query; EXPLAIN reveals scans; writes pay for every index. Measurement over guessing.' }),
          L('db-2-2', 'Transactions: all or nothing', 'text', 12, P(
            'A transaction groups writes so they land together or not at all: transfer money, debit + credit, or neither — a half-applied transfer invents or destroys currency. ACID: Atomicity (all-or-nothing), Consistency (rules hold before and after), Isolation (concurrent transactions don\'t see each other\'s half-done work), Durability (committed survives power loss). Isolation levels trade correctness for speed — READ COMMITTED for most work; understand your default before raising concurrency. Deadlocks happen when transactions lock rows in opposite orders; keep transactions short and ordered.',
          ), { keyTerms: [{ term: 'ACID', def: 'Atomic, Consistent, Isolated, Durable guarantees.' }, { term: 'Commit / rollback', def: 'Make the transaction permanent / undo it entirely.' }, { term: 'Isolation level', def: 'How much concurrent-mutation visibility a transaction accepts.' }], summary: 'Transactions make multi-step writes atomic; ACID is the promise, isolation levels are the dial. Short, ordered transactions deadlock least.' }),
          quiz('db-2-3', 'Checkpoint: transactions', 'Booking a seat: check availability, insert booking, decrement seats. Without a transaction, the worst case is…', ['A slightly slower booking', 'Two users pass the availability check concurrently and the seat is double-booked', 'The insert fails silently', 'Nothing — each statement is safe alone'], 1, 'Between check and write, another transaction can interleave (check-then-act race). Wrapping all three steps in one transaction with proper isolation serializes them — one booker wins, the other sees "sold out", never an oversell.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'architecture', title: 'Computer Architecture', tagline: 'From transistors to programs',
    description: 'How processors, memory and caches cooperate — the hardware truth behind every performance intuition.',
    level: 'Intermediate', tone: 'peach', icon: 'Cpu',
    instructor: { name: 'Prof. Marcus Hale', role: 'Systems Professor', bio: 'Teaches the machine below the language.' },
    weeks: 8, hours: 30,
    audience: 'Curious programmers who want their performance and systems intuitions grounded in hardware reality.',
    skills: ['CPU pipeline', 'Memory hierarchy', 'Caches', 'Instruction sets'],
    prerequisites: ['Programming basics'], objectives: ['Trace how a program becomes executing instructions', 'Explain why caches dominate performance', 'Reason about memory as a hierarchy of trade-offs'],
    rating: 4.4, learners: 3120,
    modules: [
      {
        id: 'ca-m1', title: 'The Machine',
        lessons: [
          L('ca-1-1', 'From source to silicon', 'text', 11, P(
            'Your code\'s full journey: source → compiler → assembly (human-readable machine instructions: mov, add, jmp) → assembler → machine code (binary the CPU decodes) → execution. The stored-program concept is the deep idea: instructions live in the same memory as data, so programs are just data the CPU reads — the foundation of every general-purpose computer.',
          ), { keyTerms: [{ term: 'ISA', def: 'Instruction set architecture — the CPU\'s command vocabulary.' }, { term: 'Stored-program concept', def: 'Instructions and data share memory; programs are data.' }], summary: 'Compilers translate to the ISA; assemblers to binary. Programs as data is the computer\'s founding idea.' }),
          L('ca-1-2', 'The CPU pipeline and the illusion of speed', 'text', 12, P(
            'CPUs overlap work in stages — fetch, decode, execute, memory, write-back — so one instruction finishes per cycle despite each taking five. Branch prediction guesses which way ifs go (wrong guesses flush the pipeline — why unpredictable branches cost); superscalar cores run several instructions per cycle. GHz stopped mattering around 2005: power and heat ended frequency scaling, so performance went parallel and specialized (GPUs, NPUs) instead.',
          ), { keyTerms: [{ term: 'Pipeline', def: 'Instruction assembly line; throughput over latency.' }, { term: 'Branch misprediction', def: 'Wrong guess flushes partially-done work.' }], summary: 'Pipelines overlap; mispredictions flush; frequency is capped by physics — parallelism is the modern answer.' }),
          quiz('ca-1-3', 'Checkpoint: the pipeline', 'Why is a data-dependent if (unpredictable, 50/50) inside a hot loop expensive on a modern CPU?', ['The if itself is slow', 'Each misprediction flushes the pipeline, wasting the work already done on wrong-path instructions', 'Branches disable caching', 'Compilers refuse to optimize loops with ifs'], 1, 'Prediction lets the pipeline charge ahead; a wrong guess discards several cycles of speculative work every time. Highly predictable branches are nearly free — data-dependent ones, taken half the time, flush constantly.'),
        ],
      },
      {
        id: 'ca-m2', title: 'The Memory Hierarchy',
        lessons: [
          L('ca-2-1', 'Caches: why locality is king', 'text', 12, P(
            'Memory is a pyramid: registers (<1 ns) → L1/L2/L3 caches (1–40 ns) → RAM (100 ns) → SSD (100 µs) → disk (ms) — each tier ~10× slower and ~10× bigger than the one above. Caches hold recently-used data because programs reuse data temporally (just used → will use again) and spatially (neighbors get used together) — the locality principles. A cache hit keeps the CPU fed; a miss stalls it for ~100 cycles. Data structures and loops that respect locality (arrays in order, not pointer-chasing) can be 10–100× faster on identical algorithms.',
          ), { keyTerms: [{ term: 'Temporal / spatial locality', def: 'Reuse soon / use neighbors soon.' }, { term: 'Cache line', def: '64-byte fetch unit — neighbors come free.' }, { term: 'Cache hit / miss', def: 'Found in cache / must fetch from RAM.' }], summary: 'The pyramid makes locality the #1 performance law: touching nearby data repeatedly is nearly free; random far memory is brutally expensive.' }),
          L('ca-2-2', 'The full picture: a request\'s journey', 'text', 11, P(
            'One web request, top to bottom: browser → OS network stack → NIC → wires → server CPU → kernel → your program → cache lookups → RAM → response. Every layer you have studied appears exactly once. Architecture literacy pays when systems misbehave: slow is usually not "the CPU" but a memory stall, a cache miss pattern, a disk seek, or a network round trip — and each has a signature you can now read.',
          ), { summary: 'One request traverses every layer. Performance literacy = knowing which layer is actually slow.' }),
          quiz('ca-2-3', 'Checkpoint: locality', 'Summing a 2-D array row-by-row vs column-by-column in C-like row-major layout. Which is faster and why?', ['Same — same operations', 'Row-by-row: consecutive memory reads fill cache lines efficiently; column jumps waste every cache line fetch', 'Column-by-column: better pipelining', 'Depends on the language'], 1, 'Row-major arrays store rows contiguously — marching down a row streams sequential memory (spatial locality: each 64-byte cache line fully used). Column access jumps a full row per element, using 4–8 bytes of every fetched line and wasting the rest — the same operation count, wildly different cache behavior.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'mobile', title: 'Mobile App Development', tagline: 'Apps in your pocket',
    description: 'UI, state and platform realities — build modern mobile apps with React Native and Flutter thinking.',
    level: 'Intermediate', tone: 'mint', icon: 'Gamepad2',
    instructor: { name: 'Dr. Jun Park', role: 'AI Product Engineer', bio: 'Ships products used by millions.' },
    weeks: 8, hours: 32,
    audience: 'Web or backend developers moving into mobile, and students targeting app development careers.',
    skills: ['Mobile UX', 'Cross-platform frameworks', 'Local storage', 'Lifecycle'],
    prerequisites: ['JavaScript basics'], objectives: ['Design touch-first, constraint-based mobile UI', 'Manage app state and lifecycle', 'Persist data locally and sync with APIs'],
    rating: 4.6, learners: 5780,
    modules: [
      {
        id: 'mb-m1', title: 'Mobile Foundations',
        lessons: [
          L('mb-1-1', 'Mobile is not small desktop', 'text', 11, P(
            'Touch replaces precision: targets need 44pt minimum, hover does not exist, gestures are a language. Fragments of attention: sessions are seconds, launch time and offline behavior are features. Constraints rule: battery, data, memory — an app that drains battery loses users regardless of features. Platform expectations differ (navigation patterns, permissions dialogs) and users notice violations. Design constraint-first: safe areas, variable text sizes, one-thumb reach zones.',
          ), { keyTerms: [{ term: 'Touch target', def: 'Minimum tappable area (~44pt) for fingers.' }, { term: 'Offline-first', def: 'Design assuming the network will disappear.' }], summary: 'Touch, interruptions, battery, data: mobile\'s constraints are its design brief. Offline behavior is a feature, not an afterthought.' }),
          L('mb-1-2', 'Cross-platform: React Native and Flutter', 'text', 12, P(
            'Two philosophies: React Native renders native controls with JavaScript logic (web skills transfer; native feel per platform); Flutter draws every pixel itself from one Dart codebase (pixel-perfect consistency, no platform-dialog surprises). Both beat double-native teams on cost; both lose on cutting-edge platform features day one. The architecture underneath is the same: components/widgets, state drives UI, platform channels escape to native code when needed. Choose per team skills and UI-consistency needs — both run production apps at scale.',
          ), { keyTerms: [{ term: 'Bridge / platform channel', def: 'The escape hatch to native APIs.' }, { term: 'Widget / component tree', def: 'The UI composition model of both frameworks.' }], summary: 'RN: native controls via JS. Flutter: full control, one language. Same mental model — UI as a function of state — as React web.' }),
          quiz('mb-1-3', 'Checkpoint: mobile UX', 'A travel app must work in subway dead zones. Highest-value investment?', ['Higher-resolution images', 'Offline caching of tickets and itineraries with sync-on-reconnect', 'Animated splash screen', 'A chat with support'], 1, 'The core user journey (show my ticket) must survive zero connectivity — cache-first with background sync. Polish and support features cannot rescue an app that fails at the moment of truth, standing at the turnstile.'),
        ],
      },
      {
        id: 'mb-m2', title: 'State, Storage & Shipping',
        lessons: [
          L('mb-2-1', 'State management and app lifecycle', 'text', 12, P(
            'Apps live a lifecycle: foreground → background → suspended → (maybe) killed — the OS reclaims memory whenever it likes, so persisted state is survival, not polish. Local state (one screen) via hooks/state objects; shared state (logged-in user, settings) via stores (Redux/Zustand, or Flutter\'s Provider/Riverpod). Rule of thumb: state lives as low as possible, lifted only when shared. Every navigation, every process death, every update flows through the same state model — get it right once.',
          ), { keyTerms: [{ term: 'App lifecycle', def: 'Foreground/background/suspended/killed states managed by the OS.' }, { term: 'Store', def: 'Single shared state container for the whole app.' }], summary: 'The OS kills background apps freely — persist early. Keep state local until it must be shared.' }),
          L('mb-2-2', 'Local storage and shipping', 'text', 11, P(
            'Storage tiers: key-value for settings (AsyncStorage/SharedPreferences), SQLite for structured offline data, files for media. Ship: build, sign, store review (guidelines matter — privacy labels, permission justifications), staged rollouts with crash analytics. Crash-free sessions and ANR (app-not-responding) rates are the health metrics stores and users both judge by.',
          ), { keyTerms: [{ term: 'ANR', def: 'App-not-responding — main-thread blocking.' }, { term: 'Staged rollout', def: 'Percentage ramps containing bad-release blast radius.' }], summary: 'Storage per shape of data; signing and staged releases discipline the last mile. Crash-free rate is the reputation metric.' }),
          quiz('mb-2-3', 'Checkpoint: lifecycle', 'Why must form input be saved continuously rather than "on submit" in a mobile app?', ['Mobile keyboards are slow', 'The OS can kill a backgrounded app anytime — unsaved input dies with it', 'Users type less accurately', 'Networks are slower'], 1, 'A phone call, a battery saver, memory pressure — any can suspend and kill your app mid-form. Since process death is routine, not exceptional, draft state belongs in durable storage continuously. This inverts desktop assumptions.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'ai-fund', title: 'Artificial Intelligence Fundamentals', tagline: 'How intelligent systems work',
    description: 'Search, knowledge, learning and reasoning — the conceptual map of AI before deep nets.',
    level: 'Beginner', tone: 'rose', icon: 'BrainCircuit',
    instructor: { name: 'Prof. Elena Marsh', role: 'AI Researcher', bio: 'Builds applied ML systems for healthcare.' },
    weeks: 8, hours: 30,
    audience: 'Anyone starting the AI learning path who wants the full conceptual map first.',
    skills: ['Search algorithms', 'Knowledge representation', 'ML concepts', 'AI ethics'],
    prerequisites: ['None — curiosity required'], objectives: ['Map the major AI paradigms and their problems', 'Explain how search and optimization underlie AI', 'Reason about AI capabilities and limits honestly'],
    rating: 4.7, learners: 9870,
    modules: [
      {
        id: 'aif-m1', title: 'The Map of AI',
        lessons: [
          L('aif-1-1', 'What AI is (and is not)', 'text', 11, P(
            'AI is the pursuit of machines performing tasks that required intelligence. Its branches: search & planning (find paths through possibilities), knowledge representation (facts and rules machines can reason over), machine learning (patterns from data), NLP/vision (perceiving language and images), robotics (acting in the world). Narrow AI — superhuman at one thing, helpless outside it — is all that exists; the chess program that beats grandmasters cannot recognize a cat. The history is boom-bust cycles of promise and "AI winters" — context for evaluating today\'s claims.',
          ), { keyTerms: [{ term: 'Narrow AI', def: 'Systems excelling at defined tasks without general understanding.' }, { term: 'AI winter', def: 'Funding collapse after inflated promises met hard limits.' }], summary: 'AI is many techniques under one banner. Today\'s systems are narrow, powerful, and history suggests healthy skepticism toward "almost human" claims.' }),
          L('aif-1-2', 'Search: the backbone of early AI', 'text', 12, P(
            'Many AI problems are search problems: find a sequence of moves from start to goal. Uninformed search (breadth-first, depth-first, the algorithms from your DSA course) explores blindly; informed search adds a HEURISTIC — an estimate of distance to goal — that guides exploration (A*: cost so far + estimated cost to go, optimal when the heuristic never overestimates). The lesson generalizes: state space + successor function + goal test + cost = a formulation that turns puzzles, routing and scheduling into one framework. Game-playing AI (minimax: assume the opponent plays optimally) is search plus an evaluation function.',
          ), { keyTerms: [{ term: 'Heuristic', def: 'Estimate guiding search toward the goal.' }, { term: 'A*', def: 'f = g (cost so far) + h (heuristic); optimal if h is admissible.' }, { term: 'Minimax', def: 'Game tree search assuming optimal opposition.' }], summary: 'Formulate as search: states, actions, goals. Heuristics turn brute force into intelligence; A* is the landmark algorithm.' }),
          quiz('aif-1-3', 'Checkpoint: heuristics', 'A* guarantees the shortest path when the heuristic…', ['Is always optimistic (never overestimates true remaining cost)', 'Is as large as possible', 'Is zero everywhere', 'Is computed exactly'], 0, 'An admissible (never-overestimating) heuristic keeps the true-optimal goal at the front of the exploration queue. Overestimate, and A* may commit early to a longer route; underestimate (down to zero = Dijkstra), and it still works, just explores more.'),
        ],
      },
      {
        id: 'aif-m2', title: 'Learning, Reasoning & Limits',
        lessons: [
          L('aif-2-1', 'Machine learning: the paradigm shift', 'text', 12, P(
            'Classic AI hand-writes rules; ML learns patterns from examples. Supervised (labeled data: spam/not-spam), unsupervised (structure without labels: customer segments), reinforcement (reward signals: game-playing agents). Every learner has the same skeleton: data → model → loss → optimization, and every learner inherits the same dangers: bias from unrepresentative data, overfitting memorization, and brittleness on out-of-distribution inputs. The field\'s modern dominance (deep learning) is the same skeleton at scale — scale changed everything and nothing.',
          ), { keyTerms: [{ term: 'Supervised / unsupervised / RL', def: 'Learn from labels / from structure / from rewards.' }, { term: 'Overfitting', def: 'Memorizing training data instead of learning the pattern.' }], summary: 'Data in, patterns out — with the skeleton of loss and optimization under every flavor, and the same three dangers across all of them.' }),
          L('aif-2-2', 'Reasoning, knowledge and the honest limits', 'text', 12, P(
            'Symbolic AI represents knowledge as facts and rules (logic, ontologies, expert systems) — transparent and precise, brittle at scale and helpless with messy perception. Modern LLMs are the opposite trade: fluid and broad, opaque and confident when wrong (hallucination). Hybrid neuro-symbolic research aims to combine them. The honest limits: current AI has no grounded understanding or goals of its own; it interpolates from training data, inherits its biases, and fails unpredictably outside its distribution. Governance questions — accountability, labor impact, alignment — are engineering questions now, not philosophy seminars.',
          ), { keyTerms: [{ term: 'Symbolic vs connectionist AI', def: 'Rules & logic vs learned statistical patterns.' }, { term: 'Hallucination', def: 'Fluent, confident, false generation.' }], summary: 'Two traditions, opposite trade-offs, increasingly combined. The limits are real: interpolation, inherited bias, and opacity — worth saying out loud.' }),
          quiz('aif-2-3', 'Checkpoint: paradigms', 'A system of hand-written IF-THEN medical rules from expert interviews is…', ['Machine learning', 'Symbolic / expert-system AI — rule-based reasoning, transparent but brittle', 'Reinforcement learning', 'Deep learning'], 1, 'Knowledge as explicit rules, no learning from data — the classic expert-system paradigm. Transparent (you can read every rule) but brittle: it cannot handle cases outside the rules and needs experts to maintain.'),
        ],
      },
    ],
    published: true,
  },

  {
    id: 'data-science', title: 'Data Science', tagline: 'From question to decision',
    description: 'The full pipeline — question, data, analysis, model, communication — that turns numbers into decisions.',
    level: 'Intermediate', tone: 'peach', icon: 'PieChart',
    instructor: { name: 'Dr. Sofia Reyes', role: 'Data Science Lead', bio: 'Turned messy hospital data into decisions for a decade.' },
    weeks: 10, hours: 40,
    audience: 'Analysts who can use pandas and want the complete, end-to-end data-science workflow.',
    skills: ['Problem framing', 'EDA', 'Modeling basics', 'Storytelling with data'],
    prerequisites: ['Python + pandas basics'], objectives: ['Frame vague questions as analyzable problems', 'Run exploratory analysis systematically', 'Communicate results that change decisions'],
    rating: 4.8, learners: 8340,
    modules: [
      {
        id: 'ds-m1', title: 'The Data Science Workflow',
        lessons: [
          L('ds-1-1', 'Questions before data', 'text', 11, P(
            'Data science begins before any data: a DECISION needing support, a question behind it, and an answer actionable within constraints. "Increase retention" is a wish; "which onboarding step predicts week-2 abandonment, and what levers move it?" is a project. Define the metric (and its counter-metric), the population, the timeframe, and the decision each analysis feeds. Most failed projects die here — beautiful analysis of the wrong question.',
          ), { keyTerms: [{ term: 'Decision-oriented analysis', def: 'Work backwards from the decision the analysis must inform.' }, { term: 'Counter-metric', def: 'The number your fix might hurt — watch both.' }], summary: 'Start from the decision. Metric, population, timeframe, action — all four before touching data.' }),
          L('ds-1-2', 'Exploratory data analysis, systematically', 'code', 13, P(
            'EDA is structured curiosity: distributions of each column (hist/describe), relationships between key pairs (scatter/correlation), segments that behave differently (groupby), and anomalies demanding explanation (outliers, impossible values, sudden spikes). Categorical univariate, numeric univariate, then bivariate — the checklist prevents wandering. Every surprise is a hypothesis; EDA\'s output is not charts but QUESTIONS worth modeling.',
          ), { code: { lang: 'python', snippet: 'import pandas as pd\n\ndf = pd.read_csv("events.csv")\nprint(df.shape)               # rows × cols\nprint(df.describe())            # numeric distributions\nprint(df["event"].value_counts())   # categorical profile\n# Segment comparison — do channels behave differently?\nprint(df.groupby("channel")["converted"].mean().sort_values(ascending=False))\n# Spikes & anomalies\ndaily = df.set_index("date").resample("D").size()\nprint(daily.nlargest(3))      # which days exploded, and why?' }, keyTerms: [{ term: 'EDA', def: 'Systematic first-contact exploration of a dataset.' }, { term: 'Segment analysis', def: 'Comparing behavior across groups.' }], summary: 'Distributions → relationships → segments → anomalies. EDA outputs questions, not charts.' }),
          quiz('ds-1-3', 'Checkpoint: framing', 'Marketing asks you to "look at the data and find insights". Your first response?', ['Start plotting everything', 'Ask what decision the insights would inform, and what action follows each possible answer', 'Build a predictive model immediately', 'Request more data'], 1, 'Without a decision and candidate actions, any insight is trivia. Forcing the question from "find insights" to "decide between A and B" turns unlimited exploration into a finite, valuable analysis.'),
        ],
      },
      {
        id: 'ds-m2', title: 'Modeling & Communication',
        lessons: [
          L('ds-2-1', 'Modeling for decisions, not accuracy', 'text', 12, P(
            'A model is a compressed relationship that must earn its complexity: start with the simplest baseline (group averages, logistic regression), add complexity only when the lift is measured AND the stakeholders can act on it. Evaluation mirrors the decision: a churn model ranks customers for outreach — evaluate ranking quality (precision@k), not raw accuracy. Every model ships with its limits: the population, timeframe and drift conditions where its numbers stop meaning anything.',
          ), { keyTerms: [{ term: 'Baseline', def: 'The simple model every complex one must beat.' }, { term: 'Precision@k', def: 'Among the k customers you would call, how many churn.' }], summary: 'Baseline first, complexity only with measured lift, and metrics that mirror the decision the model informs.' }),
          L('ds-2-2', 'Storytelling: the last mile', 'text', 12, P(
            'Analysis that doesn\'t change a decision didn\'t happen. Communicate in the decision-maker\'s language: BLUF (bottom line up front — the answer in the first sentence), then the evidence ladder (one exhibit per claim, each titled with its claim, not its chart type), then the caveats (what would change this answer). An executive summary that says "email campaigns outperform social 3:1 on conversion; recommend shifting Q3 budget" beats forty beautiful plots. Anticipate the two hard questions — "how do you know?" and "so what?" — and answer both before being asked.',
          ), { keyTerms: [{ term: 'BLUF', def: 'Bottom line up front — answer before evidence.' }, { term: 'Evidence ladder', def: 'One exhibit per claim, claim-titled.' }], summary: 'Answer first, evidence second, caveats third. The communication IS the deliverable — a notebook changes nothing by itself.' }),
          quiz('ds-2-3', 'Checkpoint: communication', 'Your analysis shows a promotion lifted sales 12% — but margins fell. The honest headline is…', ['"Promotion increased sales 12%!"', '"Promotion traded margin for volume: sales +12%, margin per sale −18% — net profit fell"', '"Data is inconclusive"', '"More analysis needed"'], 1, 'Counter-metrics are the difference between analysis and advocacy. The decision-relevant truth is the net effect; headline cherry-picking destroys the trust every future analysis depends on.'),
        ],
      },
    ],
    published: true,
  },
];

// per-course upgrade map used by courses.ts at compose time
export const UPGRADE_IDS = new Set(UPGRADE_COURSES.map((c) => c.id));

/** richer modules replace the catalog defaults at load time */
export function composeCatalog(base: Course[]): Course[] {
  const upgraded = new Map(UPGRADE_COURSES.map((c) => [c.id, c]));
  return [...base.filter((c) => !upgraded.has(c.id)), ...UPGRADE_COURSES, ...EXTRA_COURSES];
}
