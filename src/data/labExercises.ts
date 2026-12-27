// ── Practice Lab exercise library (V4) ───────────────────────────────────────
// Each exercise carries a complete teaching envelope: objective, background,
// problem statement, examples, progressive hints, solution explanation, and
// graded tests. Public tests are visible; private tests grade silently.
// `kind: 'function'` exercises are checked by calling the student's function;
// `kind: 'output'` exercises compare the whole program output line by line.

export type LabDifficulty = 'beginner' | 'easy' | 'intermediate' | 'advanced';

export interface LabTest {
  /** expression or statement whose truth decides the test, e.g. `sum_list([1,2]) == 3` */
  check: string;
  /** human-readable description shown for public tests */
  desc: string;
}

export interface LabExercise {
  id: string;
  title: string;
  difficulty: LabDifficulty;
  kind: 'function' | 'output';
  objective: string;
  background: string;
  problem: string;
  inputNote: string;
  expectedNote: string;
  examples: { input: string; output: string }[];
  starter: string;
  hints: string[];
  solutionExplanation: string;
  referenceSolution: string;
  publicTests: LabTest[];
  privateTests: LabTest[];
  /** for kind 'output': the exact expected stdout lines */
  expectedLines?: string[];
  xp: number;
}

export const LAB_EXERCISES: LabExercise[] = [
  // ═══════════ BEGINNER ═══════════
  {
    id: 'hello-you',
    title: 'Hello, You',
    difficulty: 'beginner', kind: 'function', xp: 40,
    objective: 'Write a function that builds a personalized greeting string.',
    background: 'String building with f-strings is the single most used skill in beginner Python. Functions that take input and return text are the atoms of every larger program.',
    problem: 'Write a function greet(name) that returns the string "Hello, <name>!".',
    inputNote: 'name — a string (the person\'s name).',
    expectedNote: 'Return one string: "Hello, " + name + "!".',
    examples: [
      { input: 'greet("Ada")', output: '"Hello, Ada!"' },
      { input: 'greet("Aya")', output: '"Hello, Aya!"' },
    ],
    starter: 'def greet(name):\n    # return an f-string greeting here\n    pass\n',
    hints: [
      'Use an f-string: return f"...{name}...".',
      'The exact shape is: return f"Hello, {name}!" — note the space after the comma and the exclamation mark.',
    ],
    solutionExplanation: 'An f-string embeds the parameter directly: return f"Hello, {name}!. This is the return (not print) pattern — the function hands text back so callers can print it, store it, or test it.',
    referenceSolution: 'def greet(name):\n    return f"Hello, {name}!"\n',
    publicTests: [
      { check: 'greet("Ada") == "Hello, Ada!"', desc: 'Greets Ada correctly' },
      { check: 'greet("Aya") == "Hello, Aya!"', desc: 'Greets Aya correctly' },
    ],
    privateTests: [
      { check: 'greet("") == "Hello, !"', desc: 'Handles an empty name' },
      { check: 'greet("Alexandra Robertson") == "Hello, Alexandra Robertson!"', desc: 'Handles long names' },
    ],
  },
  {
    id: 'swap-temps',
    title: 'Swap Two Values',
    difficulty: 'beginner', kind: 'function', xp: 40,
    objective: 'Swap two values and return them as a tuple.',
    background: 'Tuple unpacking lets Python swap values without a temporary variable — one of the language\'s most-loved one-liners.',
    problem: 'Write a function swap(a, b) that returns a tuple (b, a) — the values swapped.',
    inputNote: 'a, b — any two values.',
    expectedNote: 'Return (b, a).',
    examples: [
      { input: 'swap(3, 7)', output: '(7, 3)' },
      { input: 'swap("x", "y")', output: '("y", "x")' },
    ],
    starter: 'def swap(a, b):\n    # return the two values in reverse order\n    pass\n',
    hints: [
      'You can return a tuple directly: return b, a.',
      'That is the whole solution — Python packs b, a into a tuple automatically.',
    ],
    solutionExplanation: 'return b, a creates the tuple (b, a) thanks to automatic packing. Callers can unpack it: x, y = swap(x, y) — the famous one-line swap.',
    referenceSolution: 'def swap(a, b):\n    return b, a\n',
    publicTests: [
      { check: 'swap(3, 7) == (7, 3)', desc: 'Swaps numbers' },
      { check: 'swap("x", "y") == ("y", "x")', desc: 'Swaps strings' },
    ],
    privateTests: [
      { check: 'swap(0, 0) == (0, 0)', desc: 'Handles equal values' },
      { check: 'swap(-1, 1) == (1, -1)', desc: 'Handles negatives' },
    ],
  },
  {
    id: 'even-odd',
    title: 'Even or Odd',
    difficulty: 'beginner', kind: 'function', xp: 40,
    objective: 'Classify an integer using the modulo operator.',
    background: 'The modulo operator % returns the remainder of division. n % 2 is 0 for even numbers and 1 for odd — the basis of all divisibility logic in programming.',
    problem: 'Write a function is_even(n) that returns True if n is even, False otherwise.',
    inputNote: 'n — an integer (may be negative or zero).',
    expectedNote: 'A boolean: True for even, False for odd.',
    examples: [
      { input: 'is_even(4)', output: 'True' },
      { input: 'is_even(7)', output: 'False' },
    ],
    starter: 'def is_even(n):\n    # n % 2 gives the remainder of dividing by 2\n    pass\n',
    hints: [
      'n % 2 == 0 is True exactly when n is even.',
      'return n % 2 == 0 — one line. Python\'s % behaves sensibly on negatives too (-4 % 2 == 0).',
    ],
    solutionExplanation: 'Even numbers leave remainder 0 when divided by 2, so n % 2 == 0 is the complete test. Note this returns a boolean directly — no if needed.',
    referenceSolution: 'def is_even(n):\n    return n % 2 == 0\n',
    publicTests: [
      { check: 'is_even(4) is True', desc: '4 is even' },
      { check: 'is_even(7) is False', desc: '7 is odd' },
    ],
    privateTests: [
      { check: 'is_even(0) is True', desc: 'Zero is even' },
      { check: 'is_even(-3) is False', desc: 'Negative odd' },
      { check: 'is_even(-12) is True', desc: 'Negative even' },
    ],
  },
  {
    id: 'circle-area',
    title: 'Area of a Circle',
    difficulty: 'beginner', kind: 'function', xp: 40,
    objective: 'Apply a mathematical formula in code and handle float precision.',
    background: 'Formulas translate directly to code: area = πr². Floating-point results need rounding for comparison — this exercise teaches the round(x, expected_digits) habit.',
    problem: 'Write a function circle_area(r) that returns the area of a circle with radius r, rounded to 2 decimal places. Use math.pi.',
    inputNote: 'r — a non-negative number (the radius).',
    expectedNote: 'A float rounded to 2 decimals, e.g. circle_area(1) ≈ 3.14.',
    examples: [
      { input: 'circle_area(1)', output: '3.14' },
      { input: 'circle_area(2)', output: '12.57' },
    ],
    starter: 'import math\n\ndef circle_area(r):\n    # area = pi * r ** 2, rounded to 2 decimals\n    pass\n',
    hints: [
      'Compute pi * r ** 2 first; ** is exponentiation.',
      'Wrap with round(..., 2): return round(math.pi * r ** 2, 2).',
    ],
    solutionExplanation: 'return round(math.pi * r ** 2, 2). Rounding to 2 decimals avoids float comparison problems in tests — a professional habit for any money/measurement output.',
    referenceSolution: 'import math\n\ndef circle_area(r):\n    return round(math.pi * r ** 2, 2)\n',
    publicTests: [
      { check: 'round(circle_area(1), 2) == 3.14', desc: 'Unit circle ≈ 3.14' },
      { check: 'round(circle_area(2), 2) == 12.57', desc: 'Radius 2 ≈ 12.57' },
    ],
    privateTests: [
      { check: 'round(circle_area(0), 2) == 0.0', desc: 'Radius zero' },
      { check: 'round(circle_area(5), 2) == 78.54', desc: 'Radius 5 ≈ 78.54' },
    ],
  },
  {
    id: 'bmi-calc',
    title: 'BMI Calculator',
    difficulty: 'beginner', kind: 'function', xp: 50,
    objective: 'Compute a formula from two parameters and round the result.',
    background: 'BMI = weight / height² is a two-parameter formula — like the compound interest from your lessons. Multi-parameter functions are how real calculations arrive.',
    problem: 'Write a function bmi(weight, height) returning body-mass index = weight / height², rounded to 1 decimal. weight in kg, height in meters.',
    inputNote: 'weight (kg) — float; height (m) — float.',
    expectedNote: 'Float rounded to 1 decimal.',
    examples: [
      { input: 'bmi(70, 1.75)', output: '22.9' },
      { input: 'bmi(50, 1.6)', output: '19.5' },
    ],
    starter: 'def bmi(weight, height):\n    # bmi = weight / height squared\n    pass\n',
    hints: [
      'height squared is height ** 2.',
      'return round(weight / height ** 2, 1) — remember to round to ONE decimal.',
    ],
    solutionExplanation: 'return round(weight / height ** 2, 1). The ** operator binds tighter than /, so no parentheses are needed — precedence from your operators module at work.',
    referenceSolution: 'def bmi(weight, height):\n    return round(weight / height ** 2, 1)\n',
    publicTests: [
      { check: 'round(bmi(70, 1.75), 1) == 22.9', desc: '70 kg at 1.75 m' },
      { check: 'round(bmi(50, 1.6), 1) == 19.5', desc: '50 kg at 1.60 m' },
    ],
    privateTests: [
      { check: 'round(bmi(90, 1.8), 1) == 27.8', desc: '90 kg at 1.80 m' },
      { check: 'round(bmi(45, 1.5), 1) == 20.0', desc: '45 kg at 1.50 m' },
    ],
  },

  // ═══════════ EASY ═══════════
  {
    id: 'sum-list',
    title: 'Sum a List',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Implement the accumulation pattern over a list.',
    background: 'Summing a sequence is the canonical loop pattern: initialize a total, add each element, use the result. Mastering it here unlocks averages, counts, and every aggregate that follows.',
    problem: 'Write a function sum_list(nums) that returns the sum of all numbers in the list. (Do not use the built-in sum() — write the loop.)',
    inputNote: 'nums — a list of numbers, possibly empty.',
    expectedNote: 'A number: the total. Empty list → 0.',
    examples: [
      { input: 'sum_list([1, 2, 3, 4])', output: '10' },
      { input: 'sum_list([])', output: '0' },
    ],
    starter: 'def sum_list(nums):\n    total = 0\n    # add each number to total, then return it\n    pass\n',
    hints: [
      'Loop with for n in nums: and update total inside.',
      'total += n inside the loop, then return total after the loop — not inside it.',
    ],
    solutionExplanation: 'The three-part accumulation pattern: total = 0 (initialize), total += n per item (update), return total after the loop (use). Returning INSIDE the loop is the classic bug — it would exit after the first item.',
    referenceSolution: 'def sum_list(nums):\n    total = 0\n    for n in nums:\n        total += n\n    return total\n',
    publicTests: [
      { check: 'sum_list([1, 2, 3, 4]) == 10', desc: 'Positive numbers' },
      { check: 'sum_list([]) == 0', desc: 'Empty list → 0' },
    ],
    privateTests: [
      { check: 'sum_list([-1, 1, 5]) == 5', desc: 'Mixed signs' },
      { check: 'sum_list([0.5, 0.25]) == 0.75', desc: 'Floats' },
    ],
  },
  {
    id: 'reverse-string',
    title: 'Reverse a String',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Reverse a sequence using slicing, then understand the alternative.',
    background: 'Slicing with a negative step — s[::-1] — reverses any sequence. It is the idiomatic answer, but knowing the manual builder loop (prepend each character) shows you understand how the shortcut works.',
    problem: 'Write a function reverse_string(s) that returns s backwards. Use slicing — one line.',
    inputNote: 's — a string, possibly empty.',
    expectedNote: 'The reversed string; empty stays empty.',
    examples: [
      { input: 'reverse_string("abc")', output: '"cba"' },
      { input: 'reverse_string("SkillQuest")', output: '"tseuQllikS"' },
    ],
    starter: 'def reverse_string(s):\n    # remember: s[start:stop:step]\n    pass\n',
    hints: [
      'The step of -1 walks the string backwards: s[::-1].',
      'return s[::-1] — omitted start/stop mean "the whole string".',
    ],
    solutionExplanation: 'return s[::-1]. Omitted bounds default to the full sequence and step -1 walks it backwards. (The manual alternative: loop and prepend — result = ch + result.)',
    referenceSolution: 'def reverse_string(s):\n    return s[::-1]\n',
    publicTests: [
      { check: 'reverse_string("abc") == "cba"', desc: 'Basic reversal' },
      { check: 'reverse_string("") == ""', desc: 'Empty string' },
    ],
    privateTests: [
      { check: 'reverse_string("SkillQuest") == "tseuQllikS"', desc: 'Mixed case' },
      { check: 'reverse_string("a") == "a"', desc: 'Single character' },
    ],
  },
  {
    id: 'count-vowels',
    title: 'Count the Vowels',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Filter characters of a string with membership testing.',
    background: 'Counting items that pass a test combines a loop, the membership operator in, and a counter — three fundamentals in one small function.',
    problem: 'Write a function count_vowels(s) counting a, e, i, o, u — case-insensitively — in the string s.',
    inputNote: 's — any string.',
    expectedNote: 'An integer count.',
    examples: [
      { input: 'count_vowels("Hello World")', output: '3' },
      { input: 'count_vowels("SKY")', output: '0' },
    ],
    starter: 'def count_vowels(s):\n    count = 0\n    # for each character, check if it is a vowel\n    pass\n',
    hints: [
      'Normalize case first: s = s.lower().',
      'Then loop: if ch in "aeiou": count += 1. Finally return count.',
    ],
    solutionExplanation: 'Lowercase the string once, then count characters that are members of "aeiou". The membership test replaces a five-way or-chain.',
    referenceSolution: 'def count_vowels(s):\n    count = 0\n    for ch in s.lower():\n        if ch in "aeiou":\n            count += 1\n    return count\n',
    publicTests: [
      { check: 'count_vowels("Hello World") == 3', desc: 'Three vowels' },
      { check: 'count_vowels("SKY") == 0', desc: 'No vowels' },
    ],
    privateTests: [
      { check: 'count_vowels("AeIoU") == 5', desc: 'All five vowels, mixed case' },
      { check: 'count_vowels("") == 0', desc: 'Empty string' },
    ],
  },
  {
    id: 'is-palindrome',
    title: 'Palindrome Check',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Test symmetric data by comparing a value with its reverse.',
    background: 'Palindromes (level, madam, 12321) read the same both ways. The check is one comparison once you can reverse — a pattern that generalizes to symmetry problems everywhere.',
    problem: 'Write a function is_palindrome(s) returning True if s reads identically forwards and backwards.',
    inputNote: 's — a string; may be empty (empty counts as palindrome).',
    expectedNote: 'A boolean.',
    examples: [
      { input: 'is_palindrome("level")', output: 'True' },
      { input: 'is_palindrome("hello")', output: 'False' },
    ],
    starter: 'def is_palindrome(s):\n    # compare s with its reverse\n    pass\n',
    hints: [
      'Reversing uses the slicing trick: s[::-1].',
      'return s == s[::-1] — that single comparison is the whole algorithm.',
    ],
    solutionExplanation: 'return s == s[::-1]. Empty string reverses to itself, so it is correctly True. (For sentences with spaces/punctuation, clean first: s = s.lower().replace(" ", "").)',
    referenceSolution: 'def is_palindrome(s):\n    return s == s[::-1]\n',
    publicTests: [
      { check: 'is_palindrome("level") is True', desc: '"level" is a palindrome' },
      { check: 'is_palindrome("hello") is False', desc: '"hello" is not' },
    ],
    privateTests: [
      { check: 'is_palindrome("") is True', desc: 'Empty string' },
      { check: 'is_palindrome("abcdcba") is True', desc: 'Seven characters' },
    ],
  },
  {
    id: 'grade-letter',
    title: 'Grade Classifier',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Map a number to a category with an if/elif chain ordered most-specific-first.',
    background: 'Classification is one of the three decision archetypes. Branch order matters: a chain must go from the strictest threshold downward, because the first True branch wins.',
    problem: 'Write a function grade_letter(score) returning "A" (≥ 90), "B" (≥ 80), "C" (≥ 70), "D" (≥ 60), or "F" (below 60).',
    inputNote: 'score — a number from 0 to 100.',
    expectedNote: 'One of "A", "B", "C", "D", "F".',
    examples: [
      { input: 'grade_letter(95)', output: '"A"' },
      { input: 'grade_letter(72)', output: '"C"' },
    ],
    starter: 'def grade_letter(score):\n    # check from the HIGHEST band down\n    pass\n',
    hints: [
      'Start with if score >= 90 — the most restrictive band first.',
      'Then elif score >= 80, elif score >= 70, elif score >= 60, else "F". Order matters!',
    ],
    solutionExplanation: 'Descending thresholds (90, 80, 70, 60) make each elif safe: reaching the >= 80 branch means score is already < 90. Reversed order (>= 60 first) would label a 95 as "D" — the classic ordering bug.',
    referenceSolution: 'def grade_letter(score):\n    if score >= 90:\n        return "A"\n    elif score >= 80:\n        return "B"\n    elif score >= 70:\n        return "C"\n    elif score >= 60:\n        return "D"\n    return "F"\n',
    publicTests: [
      { check: 'grade_letter(95) == "A"', desc: '95 → A' },
      { check: 'grade_letter(72) == "C"', desc: '72 → C' },
    ],
    privateTests: [
      { check: 'grade_letter(59) == "F"', desc: '59 → F' },
      { check: 'grade_letter(60) == "D"', desc: 'Boundary 60 → D' },
      { check: 'grade_letter(90) == "A"', desc: 'Boundary 90 → A' },
    ],
  },
  {
    id: 'login-gate',
    title: 'Login Gate',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Combine conditions with logical operators to enforce a policy.',
    background: 'Real authorization checks are compound conditions: several requirements must ALL hold. and/or express them in readable English.',
    problem: 'Write a function can_login(username, password, is_locked) returning True only when the account is not locked AND the username is non-empty AND the password has at least 8 characters.',
    inputNote: 'username — string; password — string; is_locked — boolean.',
    expectedNote: 'True only when all three requirements pass.',
    examples: [
      { input: 'can_login("ada", "password123", False)', output: 'True' },
      { input: 'can_login("ada", "short", False)', output: 'False' },
    ],
    starter: 'def can_login(username, password, is_locked):\n    # three requirements joined with AND\n    pass\n',
    hints: [
      'Each requirement is a small condition: not is_locked, bool(username), len(password) >= 8.',
      'Join them with and: return not is_locked and len(username) > 0 and len(password) >= 8.',
    ],
    solutionExplanation: 'One return joining three conditions with and. Note the idioms: not is_locked reads naturally, and a non-empty username can be tested with bool(username) or simply username (truthiness).',
    referenceSolution: 'def can_login(username, password, is_locked):\n    return not is_locked and bool(username) and len(password) >= 8\n',
    publicTests: [
      { check: 'can_login("ada", "password123", False) is True', desc: 'Valid credentials' },
      { check: 'can_login("ada", "short", False) is False', desc: 'Password too short' },
    ],
    privateTests: [
      { check: 'can_login("ada", "password123", True) is False', desc: 'Locked account' },
      { check: 'can_login("", "password123", False) is False', desc: 'Empty username' },
      { check: 'can_login("ada", "8chars!!", False) is True', desc: 'Exactly 8 chars' },
    ],
  },
  {
    id: 'tip-splitter',
    title: 'Tip Splitter',
    difficulty: 'easy', kind: 'function', xp: 80,
    objective: 'Compute a derived value and validate inputs with guard conditions.',
    background: 'Bill splitting (total + tip, divided among people) is a real formula with a real edge case: zero people would divide by zero. Guarding invalid inputs is professional habit.',
    problem: 'Write a function split_bill(total, people, tip_percent=15) returning how much each person pays: total plus tip, divided by people. If people <= 0, return 0.',
    inputNote: 'total — float; people — int; tip_percent — float with default 15.',
    expectedNote: 'Float — per-person amount; 0 when people <= 0.',
    examples: [
      { input: 'split_bill(100, 4, 15)', output: '28.75' },
      { input: 'split_bill(60, 0)', output: '0' },
    ],
    starter: 'def split_bill(total, people, tip_percent=15):\n    # guard people <= 0 first\n    pass\n',
    hints: [
      'Guard clause: if people <= 0: return 0.',
      'Each person pays total * (1 + tip_percent / 100) / people.',
    ],
    solutionExplanation: 'Guard clause first (reject people <= 0 before any division), then the formula. Default tip_percent shows a default parameter doing real work.',
    referenceSolution: 'def split_bill(total, people, tip_percent=15):\n    if people <= 0:\n        return 0\n    return total * (1 + tip_percent / 100) / people\n',
    publicTests: [
      { check: 'round(split_bill(100, 4, 15), 2) == 28.75', desc: '100 + 15% split 4 ways' },
      { check: 'split_bill(60, 0) == 0', desc: 'Zero people guarded' },
    ],
    privateTests: [
      { check: 'round(split_bill(50, 2), 2) == 28.75', desc: 'Default 15% tip' },
      { check: 'round(split_bill(33, 3, 0), 2) == 11.0', desc: 'No tip' },
    ],
  },

  // ═══════════ INTERMEDIATE ═══════════
  {
    id: 'max-of-three',
    title: 'Max of Three',
    difficulty: 'intermediate', kind: 'function', xp: 100,
    objective: 'Find an extreme value with conditionals — then meet the built-in that replaces them.',
    background: 'Finding the maximum without max() teaches the running-best pattern that underlies searching and scoring algorithms. Real insight comes from comparing your loop to the built-in.',
    problem: 'Write a function max_of_three(a, b, c) returning the largest of the three numbers. Do NOT use max().',
    inputNote: 'a, b, c — numbers, any sign.',
    expectedNote: 'The largest value.',
    examples: [
      { input: 'max_of_three(3, 9, 5)', output: '9' },
      { input: 'max_of_three(-1, -7, -3)', output: '-1' },
    ],
    starter: 'def max_of_three(a, b, c):\n    # running-best pattern: assume one is best, challenge it\n    pass\n',
    hints: [
      'Start with best = a, then challenge: if b > best: best = b.',
      'Challenge with c the same way, then return best.',
    ],
    solutionExplanation: 'The running-best pattern generalizes to max_of_list: best = first item, then best = x if x > best. It is exactly what max() does internally — compare them in the Lab to see it.',
    referenceSolution: 'def max_of_three(a, b, c):\n    best = a\n    if b > best:\n        best = b\n    if c > best:\n        best = c\n    return best\n',
    publicTests: [
      { check: 'max_of_three(3, 9, 5) == 9', desc: 'Max in the middle' },
      { check: 'max_of_three(-1, -7, -3) == -1', desc: 'All negative' },
    ],
    privateTests: [
      { check: 'max_of_three(5, 5, 2) == 5', desc: 'Ties' },
      { check: 'max_of_three(2.5, 2.6, 2.4) == 2.6', desc: 'Floats' },
    ],
  },
  {
    id: 'second-largest',
    title: 'Second Largest',
    difficulty: 'intermediate', kind: 'function', xp: 100,
    objective: 'Track the two best values in one pass.',
    background: 'Tracking the top TWO values while scanning once is a classic interview pattern (running-best, extended). It is also how real leaderboards update without re-sorting.',
    problem: 'Write a function second_largest(nums) returning the second-largest distinct value in the list. Return None if it does not exist.',
    inputNote: 'nums — a list of numbers, length ≥ 1.',
    expectedNote: 'Second-largest distinct value, or None.',
    examples: [
      { input: 'second_largest([5, 3, 9, 1])', output: '5' },
      { input: 'second_largest([4, 4, 4])', output: 'None' },
    ],
    starter: 'def second_largest(nums):\n    # track largest AND second separately, in one pass\n    pass\n',
    hints: [
      'Keep two variables — first (largest) and second — both initialized to None.',
      'For each distinct value: if it beats first, second becomes old first; elif it beats second, second updates.',
    ],
    solutionExplanation: 'One pass maintaining (largest, second). Distinctness is handled by only updating when the value DIFFERS from first. Edge cases: fewer than 2 distinct values → None. Compare your one-pass version against sorted(set(nums))[-2] for elegance vs. efficiency.',
    referenceSolution: 'def second_largest(nums):\n    first = second = None\n    for n in nums:\n        if first is None or n > first:\n            if n != first:\n                second = first\n            first = n\n        elif n != first and (second is None or n > second):\n            second = n\n    return second\n',
    publicTests: [
      { check: 'second_largest([5, 3, 9, 1]) == 5', desc: 'Clear second place' },
      { check: 'second_largest([4, 4, 4]) is None', desc: 'No distinct second' },
    ],
    privateTests: [
      { check: 'second_largest([2]) is None', desc: 'Single element' },
      { check: 'second_largest([1, 2]) == 1', desc: 'Two elements' },
      { check: 'second_largest([-5, -2, -10, -2]) == -5', desc: 'Negative numbers' },
    ],
  },
  {
    id: 'word-frequency',
    title: 'Word Frequency',
    difficulty: 'intermediate', kind: 'function', xp: 100,
    objective: 'Count frequencies with the dict .get() pattern.',
    background: 'Frequency counting is THE dictionary pattern: for each item, counts[item] = counts.get(item, 0) + 1. It powers text analysis, vote counting, inventory — anything "how many of each".',
    problem: 'Write a function word_frequency(text) returning a dict mapping each word (lowercased, punctuation-free) to its count. Assume words are separated by spaces; strip the characters .,!? from word ends.',
    inputNote: 'text — a sentence string.',
    expectedNote: 'dict of word → count.',
    examples: [
      { input: 'word_frequency("the cat and the dog")', output: '{"the": 2, "cat": 1, "and": 1, "dog": 1}' },
    ],
    starter: 'def word_frequency(text):\n    counts = {}\n    # for each word: counts[word] = counts.get(word, 0) + 1\n    pass\n',
    hints: [
      'Split into words with text.split().',
      'Clean each word: word.strip(".,!?").lower().',
      'Then the pattern: counts[w] = counts.get(w, 0) + 1.',
    ],
    solutionExplanation: 'Split, clean (strip punctuation, lowercase), count via .get(word, 0) + 1. Professionals reach for collections.Counter for exactly this job — try from collections import Counter; Counter(words) as a bonus.',
    referenceSolution: 'def word_frequency(text):\n    counts = {}\n    for word in text.split():\n        w = word.strip(".,!?").lower()\n        counts[w] = counts.get(w, 0) + 1\n    return counts\n',
    publicTests: [
      { check: 'word_frequency("the cat and the dog") == {"the": 2, "cat": 1, "and": 1, "dog": 1}', desc: 'Basic sentence' },
    ],
    privateTests: [
      { check: 'word_frequency("Hello, hello! HELLO.") == {"hello": 3}', desc: 'Case + punctuation' },
      { check: 'word_frequency("") == {}', desc: 'Empty text' },
    ],
  },
  {
    id: 'matrix-diagonal',
    title: 'Matrix Diagonal Sum',
    difficulty: 'intermediate', kind: 'function', xp: 100,
    objective: 'Index a 2-D structure with nested loops.',
    background: 'Grids (matrices, images, game boards) are lists of lists. Diagonal sums — main (i == j) and anti-diagonal (i + j == n - 1) — teach precise index arithmetic, the core of grid algorithms.',
    problem: 'Write a function diagonal_sum(matrix) returning the sum of BOTH diagonals of a square n×n matrix (list of lists of numbers). Count the center cell only once for odd n.',
    inputNote: 'matrix — n lists of n numbers.',
    expectedNote: 'An integer — the combined diagonal sum.',
    examples: [
      { input: 'diagonal_sum([[1, 2], [3, 4]])', output: '10' },
      { input: 'diagonal_sum([[1, 2, 3], [4, 5, 6], [7, 8, 9]])', output: '30' },
    ],
    starter: 'def diagonal_sum(matrix):\n    n = len(matrix)\n    total = 0\n    # main diagonal: i == j; anti-diagonal: i + j == n - 1\n    pass\n',
    hints: [
      'Loop i in range(n); add matrix[i][i] for the main diagonal.',
      'Add matrix[i][n - 1 - i] for the anti-diagonal; subtract matrix[n // 2][n // 2] if n is odd (double-counted center).',
    ],
    solutionExplanation: 'One loop adds both diagonals via i and n-1-i. Odd n overlaps at the center — counted twice, so subtract it once. (Alternative: sum row by row checking j == i or i + j == n - 1, adding each cell once — no center fix needed.)',
    referenceSolution: 'def diagonal_sum(matrix):\n    n = len(matrix)\n    total = 0\n    for i in range(n):\n        total += matrix[i][i] + matrix[i][n - 1 - i]\n    if n % 2 == 1:\n        total -= matrix[n // 2][n // 2]\n    return total\n',
    publicTests: [
      { check: 'diagonal_sum([[1, 2], [3, 4]]) == 10', desc: '2×2 both diagonals' },
      { check: 'diagonal_sum([[1, 2, 3], [4, 5, 6], [7, 8, 9]]) == 30', desc: '3×3 center counted once' },
    ],
    privateTests: [
      { check: 'diagonal_sum([[5]]) == 5', desc: '1×1' },
      { check: 'diagonal_sum([[0, 1, 0], [1, 1, 1], [0, 1, 0]]) == 5', desc: 'Cross pattern' },
    ],
  },
  {
    id: 'safe-divide',
    title: 'Safe Divide',
    difficulty: 'intermediate', kind: 'function', xp: 100,
    objective: 'Handle a predictable runtime error with try/except.',
    background: 'Division by zero is the canonical runtime error. Some teams return None on failure; others raise — both are professional when done DELIBERATELY and documented.',
    problem: 'Write a function safe_divide(a, b) returning a / b. If b is 0, return None instead of crashing.',
    inputNote: 'a, b — numbers.',
    expectedNote: 'The quotient, or None on division by zero.',
    examples: [
      { input: 'safe_divide(10, 2)', output: '5.0' },
      { input: 'safe_divide(5, 0)', output: 'None' },
    ],
    starter: 'def safe_divide(a, b):\n    # try the division; on ZeroDivisionError return None\n    pass\n',
    hints: [
      'try: result = a / b.',
      'except ZeroDivisionError: return None; else: return result — catch the SPECIFIC exception.',
    ],
    solutionExplanation: 'try/except ZeroDivisionError around the single risky line. Catching the specific exception (not bare except) keeps other bugs — TypeError on a string, say — loud and visible.',
    referenceSolution: 'def safe_divide(a, b):\n    try:\n        return a / b\n    except ZeroDivisionError:\n        return None\n',
    publicTests: [
      { check: 'safe_divide(10, 2) == 5.0', desc: 'Normal division' },
      { check: 'safe_divide(5, 0) is None', desc: 'Zero divisor → None' },
    ],
    privateTests: [
      { check: 'safe_divide(-9, 3) == -3.0', desc: 'Negative numerator' },
      { check: 'safe_divide(0, 7) == 0.0', desc: 'Zero numerator is fine' },
    ],
  },
  {
    id: 'fizzbuzz',
    title: 'FizzBuzz',
    difficulty: 'intermediate', kind: 'output', xp: 100,
    objective: 'Produce exact multi-condition output — the classic screening exercise, done properly.',
    background: 'FizzBuzz tests three things at once: loop control, modulo logic, and BRANCH ORDER (check divisibility by 15 before 3 and 5). It is famously used in job interviews because it exposes whether you can translate precise requirements into code.',
    problem: 'Print the numbers 1 to 15, each on its own line. Multiples of 3 print "Fizz" instead; multiples of 5 print "Buzz"; multiples of BOTH print "FizzBuzz".',
    inputNote: 'No input — the program prints exactly 15 lines.',
    expectedNote: '15 lines: 1, 2, Fizz, 4, Buzz, Fizz, 7, 8, Fizz, Buzz, 11, Fizz, 13, 14, FizzBuzz.',
    examples: [{ input: '(run)', output: '1\\n2\\nFizz\\n4\\nBuzz\\nFizz\\n7\\n8\\nFizz\\nBuzz\\n11\\nFizz\\n13\\n14\\nFizzBuzz' }],
    starter: 'for n in range(1, 16):\n    # check 15 first, then 3, then 5, else print n\n    pass\n',
    hints: [
      'The order matters: test n % 15 == 0 BEFORE n % 3 and n % 5.',
      'elif chain: 15 → "FizzBuzz", 3 → "Fizz", 5 → "Buzz", else print(n).',
    ],
    solutionExplanation: 'Order is the whole game: any multiple of 15 is also a multiple of 3 and of 5, so it must be tested first or it is swallowed by the Fizz branch. Structure: if / elif / elif / else.',
    referenceSolution: 'for n in range(1, 16):\n    if n % 15 == 0:\n        print("FizzBuzz")\n    elif n % 3 == 0:\n        print("Fizz")\n    elif n % 5 == 0:\n        print("Buzz")\n    else:\n        print(n)\n',
    publicTests: [],
    privateTests: [],
    expectedLines: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'],
  },
  {
    id: 'bank-account',
    title: 'Bank Account Class',
    difficulty: 'intermediate', kind: 'function', xp: 120,
    objective: 'Model state and enforce an invariant with a class.',
    background: 'The bank-account-with-no-negative-balance is the classic class-design exercise: state (balance), behavior (deposit/withdraw), and an invariant enforced at the boundary. Everything from Module 12 in 25 lines.',
    problem: 'Write a class BankAccount with __init__(self, balance=0), deposit(amount), and withdraw(amount). withdraw returns True and subtracts when funds suffice, otherwise returns False and changes nothing. Use a property or method balance() to read the balance.',
    inputNote: 'amounts — positive numbers.',
    expectedNote: 'deposit returns the new balance; withdraw returns a boolean.',
    examples: [
      { input: 'acc = BankAccount(100); acc.withdraw(30)', output: 'True, balance 70' },
      { input: 'acc.withdraw(1000)', output: 'False, balance unchanged' },
    ],
    starter: 'class BankAccount:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        pass\n\n    def withdraw(self, amount):\n        pass\n',
    hints: [
      'deposit: add amount, return the new balance.',
      'withdraw: if amount > self.balance, return False; else subtract and return True. That if IS the invariant enforcement.',
    ],
    solutionExplanation: 'The invariant (balance >= 0) is enforced inside withdraw — the only mutation path that could break it. Keeping the check inside the class means NO outside code can drive the account negative; that is encapsulation earning its keep.',
    referenceSolution: 'class BankAccount:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance += amount\n        return self.balance\n\n    def withdraw(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance -= amount\n        return True\n',
    publicTests: [
      { check: '(lambda a: (a.deposit(50), a.balance))(BankAccount(100)) == (150, 150)', desc: 'Deposit adds and returns' },
      { check: '(lambda a: (a.withdraw(30), a.balance))(BankAccount(100)) == (True, 70)', desc: 'Withdraw succeeds' },
    ],
    privateTests: [
      { check: '(lambda a: (a.withdraw(1000), a.balance))(BankAccount(100)) == (False, 100)', desc: 'Overdraft refused' },
      { check: '(lambda a: a.withdraw(100))(BankAccount(100)) is True', desc: 'Exact balance allowed' },
    ],
  },

  // ═══════════ ADVANCED ═══════════
  {
    id: 'fib-memo',
    title: 'Fast Fibonacci',
    difficulty: 'advanced', kind: 'function', xp: 150,
    objective: 'Feel the algorithmic cost of naive recursion, then fix it with memoization.',
    background: 'Naive recursive fib is O(2^n) — fib(40) takes seconds, fib(200) takes longer than the universe. The same function with memoization is O(n). This single exercise teaches algorithmic complexity more vividly than any lecture.',
    problem: 'Write a function fib(n) returning the n-th Fibonacci number (fib(0)=0, fib(1)=1). It must be FAST: fib(150) must return almost instantly.',
    inputNote: 'n — an integer ≥ 0.',
    expectedNote: 'The n-th Fibonacci number as an int.',
    examples: [
      { input: 'fib(10)', output: '55' },
      { input: 'fib(20)', output: '6765' },
    ],
    starter: 'def fib(n):\n    # naive recursion is too slow for n=150…\n    pass\n',
    hints: [
      'Naive recursion recomputes the same values exponentially many times. Cache results you have already computed.',
      'functools.lru_cache(maxsize=None) as a decorator on your recursive function memoizes it automatically.',
      'Or build bottom-up: a, b = 0, 1, loop n times doing a, b = b, a + b; return a. O(n) time, O(1) memory.',
    ],
    solutionExplanation: 'Two professional solutions. (1) Memoization: @functools.lru_cache(maxsize=None) above the naive recursion — identical code, instantly fast, because each fib(k) is computed once. (2) Bottom-up iteration: track the last two values. Try BOTH and time them; the naive version on n=35 shows you the cliff.',
    referenceSolution: 'import functools\n\n@functools.lru_cache(maxsize=None)\ndef fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n',
    publicTests: [
      { check: 'fib(10) == 55', desc: 'fib(10) = 55' },
      { check: 'fib(20) == 6765', desc: 'fib(20) = 6765' },
    ],
    privateTests: [
      { check: 'fib(0) == 0', desc: 'Base case 0' },
      { check: 'fib(150) == 9969216677189303386214405760200', desc: 'Speed check: fib(150) instant' },
    ],
  },
  {
    id: 'csv-avg',
    title: 'CSV Column Average',
    difficulty: 'advanced', kind: 'function', xp: 150,
    objective: 'Parse CSV text, convert types defensively, and aggregate.',
    background: 'Every analytics job starts here: text rows in, numbers out, aggregate computed. The traps — header row, type conversion, blank lines — are exactly the ones that bite in real data work.',
    problem: 'Write a function average_column(csv_text, column) that parses CSV text (header row + data rows), converts the named column to float, and returns its average. Skip data rows where the value is missing or unconvertible. Return 0.0 if no valid rows.',
    inputNote: 'csv_text — a CSV string with a header row; column — the target header name.',
    expectedNote: 'A float — the average of valid values.',
    examples: [
      { input: 'average_column("name,score\\nAda,95\\nAya,88", "score")', output: '91.5' },
    ],
    starter: 'import csv, io\n\ndef average_column(csv_text, column):\n    # csv.DictReader over io.StringIO(csv_text)\n    pass\n',
    hints: [
      'csv.DictReader(io.StringIO(csv_text)) gives you dict rows.',
      'Convert with float(row[column]) inside try/except (ValueError, KeyError) — skip on failure.',
      'Accumulate total and count of valid rows; return total / count, or 0.0 when count is 0.',
    ],
    solutionExplanation: 'DictReader over StringIO turns text into dict rows; a try/except around float() skips bad rows (the defensive pattern from Module 11 applied to data). Guarding the divide (count == 0) completes the robustness triangle: bad types, missing columns, empty data.',
    referenceSolution: 'import csv, io\n\ndef average_column(csv_text, column):\n    total, count = 0.0, 0\n    for row in csv.DictReader(io.StringIO(csv_text)):\n        try:\n            total += float(row[column])\n            count += 1\n        except (ValueError, KeyError, TypeError):\n            continue\n    return total / count if count else 0.0\n',
    publicTests: [
      { check: 'average_column("name,score\\nAda,95\\nAya,88", "score") == 91.5', desc: 'Simple two-row average' },
    ],
    privateTests: [
      { check: 'average_column("v\\n1\\nxx\\n3\\n", "v") == 2.0', desc: 'Bad rows skipped' },
      { check: 'average_column("a,b\\n1,2", "zz") == 0.0', desc: 'Missing column → 0.0' },
      { check: 'average_column("only_header\\n", "only_header") == 0.0', desc: 'No data rows' },
    ],
  },
];

export const exerciseById = (id: string) => LAB_EXERCISES.find((e) => e.id === id);

export const difficultyOrder: LabDifficulty[] = ['beginner', 'easy', 'intermediate', 'advanced'];
