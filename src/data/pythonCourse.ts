// ── PYTHON PROGRAMMING: flagship complete course (V4) ──────────────────────
// 15 modules, beginner → advanced. Every lesson follows the platform teaching
// standard: objectives, explanation, key terms, examples, misconceptions,
// knowledge checks, exercises, summary, homework. Code lessons carry runnable
// snippets; module checkpoints are quizzes; guided exercises link to the
// Practice Lab via exerciseId.

import type { Course } from './courses';

const P = (...paragraphs: string[]) => paragraphs;

export const PYTHON_COURSE: Course = {
  id: 'python-zero',
  title: 'Python Programming — Complete Course',
  tagline: 'From zero to job-ready Python',
  description:
    'The complete flagship Python curriculum: 15 modules from your very first program through OOP, file handling, error handling, advanced features, data analysis and five capstone projects. Every lesson teaches, demonstrates, checks understanding and hands you a real exercise — built so a total beginner finishes able to write real software.',
  level: 'Beginner', tone: 'sky', icon: 'Code2',
  instructor: { name: 'Dr. Chen Wei', role: 'Senior Lecturer, Computer Science', bio: '10+ years teaching programming to university freshmen. Believes everyone can code — patiently.' },
  weeks: 16,
  hours: 64,
  audience: 'Complete beginners, university students, and self-taught learners who want to reach real programming ability — no prior experience required.',
  skills: ['Python 3 fundamentals', 'Control flow & functions', 'Data structures', 'OOP', 'File & error handling', 'NumPy & pandas', 'Project building'],
  prerequisites: ['None — this course starts at absolute zero'],
  objectives: [
    'Write, run and debug Python programs confidently from scratch',
    'Use variables, operators, conditionals and loops to control program flow',
    'Model real data with lists, dictionaries, tuples, sets and strings',
    'Organize code into functions, modules and classes with clean design',
    'Read and write files, handle CSV/JSON data, and manage errors gracefully',
    'Apply OOP — inheritance, encapsulation, polymorphism — to real projects',
    'Analyze datasets with NumPy and pandas and visualize results',
    'Build five complete command-line projects end to end',
  ],
  rating: 4.9, learners: 18930,
  modules: [
    // ═══════════════ MODULE 1 ═══════════════
    {
      id: 'py-m1', title: 'Introduction to Programming',
      lessons: [
        {
          id: 'py-1-1', title: 'What programming actually is', type: 'text', minutes: 10,
          content: P(
            'Programming is the craft of giving a computer precise, unambiguous instructions. A computer is unimaginably fast and tireless, but also literal-minded: it does exactly what you wrote, not what you meant. Learning to program is mostly learning to think in small, exact steps.',
            'A program is a recipe. A recipe says: take ingredients (input), follow steps (processing), serve the dish (output). Every program you will ever write has that same shape — data comes in, something happens to it, and a result comes out.',
            'Programming languages are how humans write those recipes in a form that can be translated into the machine instructions a CPU executes. There are hundreds of languages; Python is the most popular first language in the world because its code reads almost like English.',
          ),
          objectives: [
            'Explain what a program is in terms of input, processing and output',
            'Describe the role of a programming language and an interpreter',
            'Break an everyday task into exact, ordered steps a machine could follow',
          ],
          keyTerms: [
            { term: 'Program', def: 'A sequence of instructions a computer executes to perform a task.' },
            { term: 'Programming language', def: 'A structured notation humans write that gets translated into machine instructions.' },
            { term: 'Interpreter', def: 'A program that reads and executes source code line by line, translating as it goes.' },
            { term: 'Algorithm', def: 'An exact, finite, ordered set of steps that solves a problem.' },
          ],
          examples: [
            'A vending machine program: read the chosen item (input), check the paid amount (processing), release the item or show an error (output).',
            'Google Maps route planning: read start and destination, compute shortest path over the road graph, display turn-by-turn directions.',
          ],
          misconceptions: [
            { wrong: 'Programming is about memorizing commands.', right: 'Commands are looked up, not memorized. Programming is about decomposition — breaking problems into steps. The syntax is the trivial part.' },
            { wrong: 'Good programmers write code right the first time.', right: 'Even experts write code with mistakes daily. Professionals differ in how quickly they find and fix them.' },
          ],
          summary: 'A program is exact instructions: input, processing, output. Python lets you write those instructions in readable text, and an interpreter executes them. The real skill — decomposing problems — is what this course trains.',
          homework: 'Write, on paper, an exact step-by-step "algorithm" for making a cup of tea that a robot with zero common sense could follow. Then find three places where a human would just "know what you mean" but the robot would fail.',
        },
        {
          id: 'py-1-2', title: 'How computers execute instructions', type: 'text', minutes: 12,
          content: P(
            'Underneath every programming language is hardware that only understands one thing: electrical signals representing 0s and 1s. Everything — your photo, your chat message, a Python program — is ultimately a very long number stored in binary.',
            'The journey from your code to running behavior has stages. Source code (the text you write) is translated by an interpreter or compiler into machine code (binary instructions the CPU understands). The CPU then fetches each instruction, decodes it, executes it, and stores results in memory — billions of times per second.',
            'Two kinds of translators exist. A compiler (C, Rust) translates the whole program before it runs, producing a fast standalone file. An interpreter (classic Python) translates and runs line by line at runtime, which trades some speed for enormous flexibility — you can run code interactively and inspect anything while it runs.',
            'Memory matters to every programmer: variables live in RAM while a program runs, and that memory is wiped when the program ends. Persistent data must be written to disk, which is why file handling (Module 10) exists.',
          ),
          objectives: [
            'Distinguish source code, machine code, memory and storage',
            'Explain the difference between a compiler and an interpreter',
            'Understand why data in variables disappears when a program ends',
          ],
          keyTerms: [
            { term: 'Binary / machine code', def: 'Instructions encoded as 0s and 1s that the CPU executes directly.' },
            { term: 'Compiler', def: 'Translates an entire program to machine code before execution.' },
            { term: 'Interpreter', def: 'Translates and executes code line by line while the program runs.' },
            { term: 'RAM', def: 'Fast, temporary memory holding a program\'s live data while it runs.' },
            { term: 'CPU', def: 'The processor: fetches, decodes and executes machine instructions.' },
          ],
          examples: [
            'Compilers: C/C++ programs are translated once into .exe files you can double-click. Interpreters: you can type python and experiment line by line in a REPL.',
            'When your laptop loses power with unsaved work, the work is gone — it lived in RAM. Saving writes it to disk, which survives power loss.',
          ],
          misconceptions: [
            { wrong: 'Python is slow, so it is a bad first language.', right: 'For learning, automation, data and AI, Python\'s speed is plenty (its heavy math runs in optimized C libraries). Developer speed beats CPU speed in most real work.' },
            { wrong: 'More RAM always makes programs faster.', right: 'RAM holds live data; it prevents running out of space, but the CPU and algorithm determine speed.' },
          ],
          summary: 'Your Python text is translated into binary instructions that the CPU executes, using RAM for live data. Interpreters trade a little speed for instant feedback and flexibility — ideal for learning.',
          furtherReading: ['"How do CPUs work?" — simple explanation videos on YouTube by Branch Education.', 'Python official docs: docs.python.org, section "What is Python?"'],
        },
        {
          id: 'py-1-3', title: 'Meet Python: history and why it won', type: 'text', minutes: 8,
          content: P(
            'Python was created by Guido van Rossum, first released in 1991. He named it after Monty Python\'s Flying Circus — which is why the official tutorials reference spam and eggs instead of foo and bar.',
            'Python\'s core philosophy, written up as "The Zen of Python", values readability above cleverness: explicit is better than implicit, simple is better than complex, readability counts. You can read it yourself by typing import this in any Python prompt.',
            'Python won the popularity race for concrete reasons: its syntax is minimal and consistent; it ships with "batteries included" (a huge standard library for files, web, math); and it became the native language of data science and AI — pandas, NumPy, PyTorch and scikit-learn are all Python-first. That ecosystem makes Python the highest-leverage first language you can learn in 2026.',
          ),
          objectives: [
            'Describe Python\'s origins and design philosophy',
            'Name the main reasons for Python\'s popularity in industry and education',
          ],
          keyTerms: [
            { term: 'The Zen of Python', def: '20 aphorisms capturing Python\'s design philosophy (import this).' },
            { term: 'Standard library', def: 'Modules shipped with Python for files, math, dates, web and more — no install needed.' },
            { term: 'Ecosystem', def: 'The third-party packages (pandas, PyTorch…) and community built around a language.' },
          ],
          examples: [
            'NASA uses Python for analysis pipelines; Instagram and Spotify run large Python services; every serious AI lab prototypes in Python.',
          ],
          misconceptions: [
            { wrong: 'Python is only for beginners and not "real" programming.', right: 'YouTube, Reddit, Dropbox and most machine-learning infrastructure run on Python at enormous scale. Beginner-friendly and industrial-strength are not opposites.' },
          ],
          summary: 'Python is a 30-year-old language designed for readability, with an unmatched data/AI ecosystem — which is exactly why it is the right first language and the right career language.',
          homework: 'Open the Practice Lab, type import this, and run it. Read the Zen of Python and pick the three aphorisms you think will matter most to you — you will meet all of them again in this course.',
        },
        {
          id: 'py-1-4', title: 'Installing Python, environments and editors', type: 'text', minutes: 12,
          content: P(
            'On this platform you never need to install anything — the Practice Lab runs real Python in your browser. But on your own laptop you will want a local setup, and understanding the pieces makes every tutorial you ever follow less confusing.',
            'There are three pieces: the Python interpreter itself (the program that runs .py files), an environment (the folder + tools that keep each project\'s packages separate so projects never fight over versions), and an editor (where you write code). VS Code with the Python extension is today\'s default choice for learners — free, fast, with debugging and inline execution built in. Alternatives: PyCharm Community (heavier, very capable) or Jupyter Notebooks (great for data experiments, Module 14).',
            'Installation: on Windows, download from python.org and tick "Add Python to PATH". On macOS, python3 ships with the OS or install via Homebrew. On Linux it is usually preinstalled. Then check it worked by opening a terminal and running python --version.',
            'Virtual environments are the one habit to build early: python -m venv .venv creates an isolated folder of packages per project; you "activate" it, then pip install only touches that project. Skip this and in six months a broken package will ruin an unrelated project.',
          ),
          objectives: [
            'Name the three pieces of a Python setup and their roles',
            'Install or verify Python on your own machine',
            'Create and activate a virtual environment',
          ],
          keyTerms: [
            { term: 'Interpreter', def: 'The python program that executes your source files.' },
            { term: 'Virtual environment', def: 'An isolated per-project package folder, preventing version conflicts.' },
            { term: 'pip', def: 'Python\'s package installer (installs libraries from PyPI).' },
            { term: 'REPL', def: 'Read-Eval-Print Loop — the interactive >>> prompt for experimenting.' },
            { term: 'IDE / editor', def: 'The program you write code in (VS Code, PyCharm…).' },
          ],
          misconceptions: [
            { wrong: 'You must install Python to learn it.', right: 'Not here: the Practice Lab runs real Python in your browser. Install when you want to build files and projects on your own machine.' },
            { wrong: 'Install every package globally so it is always available.', right: 'Global installs create version conflicts between projects. Virtual environments solve this — professionals use one per project.' },
          ],
          summary: 'Browser first (zero setup), local later: interpreter + editor + one virtual environment per project. VS Code, python --version to verify, python -m venv .venv for isolation.',
          furtherReading: ['realpython.com/installing-python/', 'docs.python.org/tutorial — chapter 1 and 2'],
          homework: 'Install Python on your own machine if you have not, and verify with python --version in a terminal. Create a folder myquest, a venv inside it, and write hello.py that prints your name. Run it.',
        },
        {
          id: 'py-1-5', title: 'Your first Python program', type: 'code', minutes: 12,
          content: P(
            'Time to write code. This program introduces the two things you will use in literally every Python program: the print() function, which sends text to the screen, and variables, which store values under a name.',
            'Read the code line by line before running it. Predict what it prints. Then run it in the Practice Lab — in the code tracer you can even watch each line execute step by step and see the variables change.',
          ),
          code: {
            lang: 'python',
            snippet: `# My first program — run it, then change the values and run again
name = "Ada"
year = 2026
birth_year = 1815
age = year - birth_year

print("Hello, world!")
print("My name is", name)
print("Age this year:", age)

# An f-string embeds values directly in text — the modern way:
print(f"{name} would be {age} years old in {year}.")`,
          },
          objectives: [
            'Run a Python program and read its output',
            'Create variables and use them in print() and f-strings',
          ],
          keyTerms: [
            { term: 'print()', def: 'Built-in function that writes its arguments to the screen.' },
            { term: 'f-string', def: 'A string prefixed with f where {expressions} are evaluated and inserted.' },
            { term: 'Variable', def: 'A name bound to a value: name = "Ada".' },
          ],
          misconceptions: [
            { wrong: 'print "shows the value of a variable automatically".', right: 'Nothing appears on screen unless you print it. The screen only changes when you call print() (or when an error occurs).' },
          ],
          summary: 'Programs run top to bottom. Variables store values; print() displays them; f-strings like f"Hi {name}" embed values in text. Change the code and re-run — experimenting is the fastest way to learn.',
          homework: 'Modify the program: add a variable city with your city, and print one more sentence using an f-string. Then break it on purpose (remove a quote) and read the error message — Module 11 makes you fluent in those.',
          exerciseId: 'hello-you',
        },
        {
          id: 'py-1-6', title: 'Syntax, indentation and comments', type: 'text', minutes: 12,
          content: P(
            'Syntax is the grammar of a language — the rules about what is allowed where. Python\'s syntax is famously small. Nearly everything you will write for the first months is built from: values, names, operators, function calls, and indented blocks.',
            'Here is Python\'s most unusual rule: indentation is syntax. Where C or Java use { braces } to group statements, Python uses indentation — every line in the same block must be indented by the same amount (convention: 4 spaces). This is not a style preference; a wrong indent is an error or a different program. The good news: it forces readable code on everyone.',
            'Comments start with # and run to the end of the line. Python ignores them completely — they exist for humans. Use them to explain WHY code does something, not WHAT it obviously does. The best comment explains a decision; the worst restates the code in English.',
            'Python is case-sensitive: Name and name are different variables. It also cares about quotes matching: "hello" and \'hello\' are the same string, but "hello\' is a syntax error.',
          ),
          objectives: [
            'Write syntactically valid Python: matched quotes, consistent case, correct colons',
            'Use indentation correctly and explain why it matters',
            'Write comments that explain intent',
          ],
          keyTerms: [
            { term: 'Syntax', def: 'The grammatical rules a program must follow to be valid.' },
            { term: 'Indentation', def: 'Leading spaces defining which statements belong to the same block.' },
            { term: 'Block', def: 'A group of statements executed together (body of if, loop, function).' },
            { term: 'Comment', def: 'Text after # ignored by Python, written for humans.' },
            { term: 'Case-sensitive', def: 'Distinguishing uppercase from lowercase: Total ≠ total.' },
          ],
          examples: [
            'Good comment: "# retry twice — the sensor occasionally returns garbage". Bad comment: "# add 1 to counter" above counter = counter + 1.',
            'A 1-space vs 4-space indent mix is the classic beginner error pasted from websites: the code either crashes with IndentationError or silently runs the wrong way.',
          ],
          misconceptions: [
            { wrong: 'You can indent with any amount as long as it looks aligned in my editor.', right: 'Tabs vs spaces, or mixing 2-space and 4-space blocks, causes IndentationError or subtle bugs. Configure your editor to insert 4 spaces when you press Tab.' },
            { wrong: 'Comments make the program slower.', right: 'Comments are stripped before execution. Zero runtime cost — write them freely.' },
          ],
          summary: 'Python\'s syntax is small: values, names, calls, indented blocks. Indentation is syntax, not style — use 4 spaces. Comments (#) explain why, cost nothing, and are a professional habit from day one.',
          homework: 'Take your hello program from the previous lesson and: (1) add two comments — one explaining a choice, (2) deliberately mis-indent one line, run it, read the IndentationError, then fix it.',
        },
        {
          id: 'py-1-7', title: 'Module 1 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'Which statement about Python indentation is TRUE?',
            options: [
              'Indentation is optional decoration to make code pretty',
              'Blocks are defined with { } braces, indentation is only convention',
              'Statements at the same block level must share the same indentation; mixing levels changes meaning or raises IndentationError',
              'You must use tab characters; spaces cause errors',
            ],
            correct: 2,
            explanation: 'In Python, indentation IS the block structure. Lines in the same block must align; changing the indent ends the block or raises IndentationError. Four spaces is the convention (tabs can work if used consistently, but spaces are standard).',
          },
        },
      ],
    },

    // ═══════════════ MODULE 2 ═══════════════
    {
      id: 'py-m2', title: 'Variables and Data Types',
      lessons: [
        {
          id: 'py-2-1', title: 'Variables: named boxes that hold values', type: 'text', minutes: 12,
          content: P(
            'A variable is a name that refers to a value in memory. You create one with an assignment: score = 95. From then on, the name score can be used anywhere the value is needed. Reassigning — score = 100 — makes the name refer to a new value; the old one is discarded (or freed when nothing refers to it).',
            'Think of a variable as a sticky note on a box, not the box itself. In Python the note can move to a different box of a completely different type: x = 5 then x = "hello" is legal, because a name is just a label attached to an object.',
            'Assignment is right-to-left: total = price * quantity computes the right side first (using current values), then binds the result to the name on the left. That is why x = x + 1 makes sense — it means "take x\'s value, add 1, rebind x to the result". The shortcut x += 1 does the same and you will see it constantly.',
            'You can assign several names at once: a, b = 1, 2, and even swap in one line: a, b = b, a — no temporary variable needed. These small conveniences are idiomatic Python.',
          ),
          objectives: [
            'Create and reassign variables with correct naming',
            'Explain assignment as "compute the right side, bind the left name"',
            'Use augmented assignment (+=) and multiple assignment',
          ],
          keyTerms: [
            { term: 'Assignment', def: 'Binding a name to a value: name = expression.' },
            { term: 'Reassignment', def: 'Binding an existing name to a new value.' },
            { term: 'Augmented assignment', def: 'Shorthand like +=, -= that updates a variable in place.' },
            { term: 'Name binding', def: 'Python\'s model: variables are names attached to objects.' },
          ],
          misconceptions: [
            { wrong: 'A variable is a labeled storage cell that stores a typed value, like in C.', right: 'Python names are labels attached to objects; the type lives on the object, not the variable. That is why x can be an int then a string.' },
            { wrong: 'x = x + 1 is impossible math.', right: 'It is an instruction, not an equation: new value of x = old value + 1. In programming, = means assignment, not equality.' },
          ],
          examples: [
            'Swapping without a temp: a, b = b, a. In older languages you need a third variable; Python unpacks the right side first.',
            'Running totals: total = 0, then in a loop total += price — the pattern behind every sum, average and counter you will ever write.',
          ],
          summary: 'Variables are names bound to values. Assignment evaluates the right side, then binds the left name. x += 1 updates in place; a, b = b, a swaps. Names have no type — objects do.',
          exerciseId: 'swap-temps',
        },
        {
          id: 'py-2-2', title: 'Naming conventions every professional follows', type: 'text', minutes: 8,
          content: P(
            'Names are read far more often than they are written — studies suggest developers spend 10x more time reading code than writing it. Python\'s official style guide (PEP 8) exists so all Python code looks familiar: variables and functions use snake_case (total_price, calculate_tax); constants use UPPER_SNAKE (MAX_RETRIES, TAX_RATE); names must start with a letter or underscore and contain only letters, digits and underscores.',
            'Rules (hard errors): no digits at the start (2nd_place is invalid), no spaces, no hyphens (they mean subtraction), no reserved keywords like if, for, class. Conventions (not errors, but do them anyway): be descriptive but concise — students_per_class beats spc and students_per_class_in_current_semester; booleans read like questions: is_valid, has_permission, can_edit.',
            'A practical test: read your variable name out loud in the sentence where it is used. "For each student in students_per_class, print the student" reads well; "For each s in lst, print s" does not.',
          ),
          objectives: [
            'Apply PEP 8 naming: snake_case, descriptive booleans, UPPER constants',
            'Avoid reserved keywords and invalid identifiers',
          ],
          keyTerms: [
            { term: 'PEP 8', def: 'Python\'s official style guide — the community naming/formatting standard.' },
            { term: 'snake_case', def: 'Lowercase words joined by underscores: total_price.' },
            { term: 'Identifier', def: 'The technical name for a variable/function/class name.' },
            { term: 'Keyword', def: 'A reserved word (if, for, class…) that cannot be used as a name.' },
          ],
          misconceptions: [
            { wrong: 'Short names make code faster.', right: 'Name length has zero effect on execution speed. Slightly longer, clearer names make code dramatically easier to understand and debug.' },
            { wrong: 'Naming conventions are optional opinions.', right: 'PEP 8 is the shared dialect of the entire Python world. Breaking it makes your code harder for every other Python developer — including future you — to read.' },
          ],
          summary: 'snake_case for variables, UPPER_SNAKE for constants, question-style booleans (is_/has_/can_), never start with a digit, never use keywords. Read your names out loud to test them.',
        },
        {
          id: 'py-2-3', title: 'Integers and floats: numbers in Python', type: 'code', minutes: 12,
          content: P(
            'Python has two numeric types you will use daily. int covers whole numbers of any size — Python ints are unbounded, so factorial(500) just works. float covers decimal numbers, stored in a format (IEEE-754 double) that cannot represent every decimal exactly.',
            'That last point bites every programmer eventually: 0.1 + 0.2 is not exactly 0.3 in binary floating point. For money, never compare floats directly — use round(), or better, the decimal module (Module 9 covers this pattern).',
            'Division always returns a float (7 / 2 == 3.5), even when it divides evenly. Use // for floor division (drops the remainder: 7 // 2 == 3) and % for the remainder itself (7 % 2 == 1). ** is exponentiation. These five operators cover nearly all numeric code.',
          ),
          code: {
            lang: 'python',
            snippet: `# Integers: exact, unlimited size
big = 2 ** 100
print("2^100 =", big)

# The division family — learn the difference between them
print(7 / 2)    # 3.5   true division → always float
print(7 // 2)   # 3     floor division → drops remainder
print(7 % 2)    # 1     modulo → the remainder

# Float trap everyone meets once
print(0.1 + 0.2)              # 0.30000000000000004 (!)
print(round(0.1 + 0.2, 2))    # 0.3 — round for display/money`,
          },
          objectives: [
            'Choose between int and float appropriately',
            'Use /, //, % and ** correctly and predict their results',
            'Explain why float arithmetic surprises beginners and how to handle money values',
          ],
          keyTerms: [
            { term: 'int', def: 'Whole numbers, positive or negative, of unlimited size.' },
            { term: 'float', def: 'Decimal numbers in binary floating-point — fast but inexact for some decimals.' },
            { term: 'Floor division (//)', def: 'Division that discards the fractional part.' },
            { term: 'Modulo (%)', def: 'The remainder of a division — the core of divisibility logic.' },
          ],
          misconceptions: [
            { wrong: '0.1 + 0.2 == 0.3 failed, so Python is buggy.', right: 'It is how ALL binary floating point works in every language. Use round() for display and decimal for money.' },
            { wrong: '7 / 2 should be 3.', right: 'In Python 3, / always produces a float (3.5). Integer-truncating division is an explicit choice: //.' },
          ],
          summary: 'ints are exact and unbounded; floats are fast but inexact for decimals — round for display, never compare floats with ==. Division: / float, // floor, % remainder, ** power.',
          exerciseId: 'even-odd',
        },
        {
          id: 'py-2-4', title: 'Strings: text and how to build it', type: 'text', minutes: 12,
          content: P(
            'A string (str) is text: names, messages, file contents — a sequence of characters. Create it with matching single or double quotes: "Ada" or \'Ada\'. If the text contains a quote, use the other kind or escape with backslash: "She said \\"hi\\"".',
            'Concatenate with + (repeat with *): greeting = "Hello, " + name + "!". But for anything beyond two pieces, f-strings are the professional choice: f"Hello, {name}! You have {count} messages." Any expression inside the braces is evaluated — including function calls and arithmetic.',
            'Strings are immutable: every operation (upper(), replace(), slicing) returns a NEW string; the original never changes. s.upper() does not fix s — you must use the result: s = s.upper(). Immutability is a theme you will meet again with tuples; understanding it now prevents a whole class of bugs.',
            'Two essentials live here: len(s) gives the character count, and the index/slice notation s[0], s[-1], s[1:4] picks out characters (Module 6 goes deep). Multi-line text uses triple quotes: """...""" — also used for documentation strings.',
          ),
          objectives: [
            'Create strings with correct quoting and escaping',
            'Build text with f-strings embedding any expression',
            'Explain string immutability and why s.upper() alone does nothing',
          ],
          keyTerms: [
            { term: 'str', def: 'An immutable sequence of characters.' },
            { term: 'Escape sequence', def: 'Backslash codes like \\n (newline), \\t (tab), \\" (quote).' },
            { term: 'f-string', def: 'f"...{expr}..." — evaluates expressions inline inside text.' },
            { term: 'Immutable', def: 'Cannot be changed after creation; operations return new objects.' },
          ],
          misconceptions: [
            { wrong: 's.upper() converts s to uppercase.', right: 'It returns a new uppercase string; s is untouched. You need s = s.upper() to keep the result.' },
            { wrong: '"5" + "3" should be 8.', right: '"5" + "3" is "53" — + on strings concatenates. Mixing text and numbers (e.g. "age: " + 25) raises TypeError; use an f-string instead.' },
          ],
          summary: 'Strings are immutable text. Concatenate with + (or *), embed values with f-strings, escape special characters with backslash, and always capture the result of string methods.',
          homework: 'Write a program that stores your first and last name, then prints a "name tag" using one f-string: Hi, I\'m FIRST LAST, and my name has N characters in total.',
        },
        {
          id: 'py-2-5', title: 'Booleans and type conversion', type: 'code', minutes: 12,
          content: P(
            'A boolean is one of two values: True or False (capitalized — true is a NameError in Python). Booleans are the output of every comparison: 5 > 3 is True, "a" == "b" is False. They drive every if statement and while loop you will write.',
            'Type conversion (casting) moves values between types: int("42") → 42, str(3.14) → "3.14", float("2.5") → 2.5, bool(x) → False only when x is "empty-ish" (0, "", [], None) and True otherwise. Conversion is the bridge between user input (always text) and computation (needs numbers) — input handling in the next lesson depends on it.',
            'Watch the failure modes: int("3.5") crashes (a string that LOOKS numeric but is not an int literal), int(3.5) truncates to 3, and int("abc") raises ValueError. When converting anything from a user, plan for the error case — that is exactly what try/except in Module 11 is for.',
            'Python also has None — a special value meaning "nothing here yet". A function with no return statement returns None; an unset optional field is None. It is not 0, not "", not False — though it is falsy. Testing for it uses is None / is not None, never == None.',
          ),
          code: {
            lang: 'python',
            snippet: `# Booleans come from comparisons
print(10 > 5)        # True
print("admin" == "root")  # False

# Casting: the bridge between text and numbers
age_text = "21"
age = int(age_text)        # str → int
price = float("9.99")      # str → float
label = str(2026)          # int → str
print(age + 1, price, label + "!")

# What is "truthy"? Empty things are False
print(bool(0), bool(""), bool([]))     # False False False
print(bool(7), bool("hi"), bool([0]))  # True True True

# None: the "nothing" value
result = None
print(result is None)  # True — always use "is" with None`,
          },
          objectives: [
            'Produce and combine booleans with comparisons',
            'Convert between str, int, float safely and predict failures',
            'Use None correctly with is / is not',
          ],
          keyTerms: [
            { term: 'bool', def: 'True or False; the result of comparisons and logic.' },
            { term: 'Casting', def: 'Converting a value to another type: int(), str(), float(), bool().' },
            { term: 'None', def: 'The single "no value" object; test with `is None`.' },
            { term: 'Truthy / falsy', def: 'How Python treats values in conditions: empties are falsy, everything else truthy.' },
          ],
          misconceptions: [
            { wrong: 'if x == None: is the right way to test for nothing.', right: 'Always `if x is None:`. `==` can be overridden by classes; `is` checks identity, which is what None requires. (Same reason you use is True rarely, is False almost never.)' },
            { wrong: 'bool("False") is False.', right: 'Any non-empty string is truthy — bool("False") is True! Casting only looks at emptiness.' },
          ],
          summary: 'Booleans power all decisions. Casting bridges text and numbers but can crash on bad input. None means "nothing", checked with is. Empty values are falsy; everything else is truthy.',
          exerciseId: 'bmi-calc',
        },
        {
          id: 'py-2-6', title: 'Input and output: talking to the user', type: 'code', minutes: 12,
          content: P(
            'Programs become interactive with input(): it prints an optional prompt, waits for the user to type a line, and returns that line as a string. This is why casting matters — input() ALWAYS returns str, even when the user types digits.',
            'The classic first interactive program asks for a name and greets; the classic second one asks for two numbers and must convert before math. Forgetting int() around input() and then doing arithmetic is the single most common beginner bug: "5" + "3" silently gives "53".',
            'Output has more control than print() alone: sep controls the separator between arguments (default space), end controls what follows (default newline) — print("Loading", end="") then later print(".", end="") builds a progress effect. Later you will meet formatted output with :.2f for fixed decimals (Module 6 covers format specs fully).',
          ),
          code: {
            lang: 'python',
            snippet: `# input() always returns a STRING
name = input("What is your name? ")
print(f"Nice to meet you, {name}!")

# The #1 beginner bug: forgetting to convert
a = input("First number: ")     # e.g. user types 5  → a is "5"
b = input("Second number: ")    # e.g. user types 3  → b is "3"
print("Wrong:", a + b)          # "53"  ← string concatenation!
print("Right:", int(a) + int(b))  # 8

# sep and end give you output control
print("2026", "11", "12", sep="-")   # 2026-11-12
print("Loading", end="")
print("...done")                    # same line`,
          },
          objectives: [
            'Read user input with input() and convert it to the right type',
            'Diagnose and fix the classic string-concatenation arithmetic bug',
            'Control output with sep and end',
          ],
          keyTerms: [
            { term: 'input()', def: 'Reads one line of user input and returns it as a string.' },
            { term: 'Prompt', def: 'The text shown to the user before input() waits.' },
            { term: 'sep / end', def: 'print() options controlling separators and line endings.' },
          ],
          misconceptions: [
            { wrong: 'input() returns a number if the user types digits.', right: 'Never. input() always returns str. int(input(...)) is the standard conversion idiom — and it raises ValueError on bad input, which you will soon handle with try/except.' },
          ],
          summary: 'input() → always a string; convert before math. The a + b gives "53" bug is the rite of passage of every Python learner — now it will not be yours. Use sep/end for output control.',
          exerciseId: 'circle-area',
        },
        {
          id: 'py-2-7', title: 'Constants and when to use them', type: 'text', minutes: 7,
          content: P(
            'A constant is a value that should not change during a program\'s run: TAX_RATE = 0.08, MAX_LOGIN_ATTEMPTS = 3, PI = 3.14159. Python has no true constant keyword — by convention, UPPER_SNAKE names mean "do not reassign this". The language will not stop you, but every reader (including linters and code reviewers) will treat reassignment as a mistake.',
            'Why bother? Magic numbers are the alternative — writing if attempts > 3 scattered through code. When the policy changes to 5, you hunt every 3 and pray you found them all, while 3 might also mean "months in a quarter" elsewhere. A named constant makes intent explicit and change safe in exactly one place.',
            'The professional habit: any literal that means something (limits, thresholds, rates, file names, URLs) gets a named constant at the top of the file or module. Pure 0s and 1s in loops need no name.',
          ),
          objectives: [
            'Replace magic numbers with named constants',
            'Follow the UPPER_SNAKE convention and explain its purpose',
          ],
          keyTerms: [
            { term: 'Constant', def: 'A value fixed for the program run, named in UPPER_SNAKE by convention.' },
            { term: 'Magic number', def: 'An unnamed literal whose meaning is hidden, making code hard to read and change.' },
          ],
          misconceptions: [
            { wrong: 'Python constants prevent reassignment.', right: 'They are convention only — but conventions in Python are stronger than keywords elsewhere: linters flag UPPER_SNAKE reassignment, and reviewers will reject it.' },
          ],
          summary: 'Name your meaningful literals in UPPER_SNAKE at the top of the file. One definition, many uses, one-place changes. Magic numbers are technical debt from the first line.',
        },
        {
          id: 'py-2-8', title: 'Module 2 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'User runs this code and types 5 then 3 at the prompts:\n\na = input("a: ")\nb = input("b: ")\nprint(a + b)\n\nWhat is printed, and why?',
            options: [
              '8 — input converts digits to numbers automatically',
              '"53" — input() always returns strings, and + on strings concatenates',
              'Error — you cannot use + on input values',
              '"5 3" — print adds a space between arguments',
            ],
            correct: 1,
            explanation: 'input() always returns str regardless of what the user types. "5" + "3" concatenates to "53" with no error — this silent wrong-result case is the classic beginner trap. Fix: int(input(...)).',
          },
        },
      ],
    },

    // ═══════════════ MODULE 3 ═══════════════
    {
      id: 'py-m3', title: 'Operators',
      lessons: [
        {
          id: 'py-3-1', title: 'Arithmetic operators and expressions', type: 'code', minutes: 10,
          content: P(
            'You met the arithmetic family in Module 2; now use them fluently. The full set: + - * / // % **, plus the unary minus. Two composition rules matter more than the operators themselves: expressions evaluate to a single value that can be nested anywhere, and mixed int/float arithmetic promotes to float automatically.',
            'Build complex formulas from small tested pieces. Instead of one giant formula, compute intermediate results into well-named variables — it reads better and errors localize to one line.',
          ),
          code: {
            lang: 'python',
            snippet: `# A real formula: compound interest A = P(1 + r/n)^(nt)
P = 1000      # principal
r = 0.05      # annual rate
n = 12        # compounds per year
t = 10        # years

A = P * (1 + r / n) ** (n * t)
print(f"Balance after {t} years: {A:.2f}")   # :.2f → 2 decimals

# Augmented assignment in a running total
total = 0
for price in [12.50, 7.25, 3.99]:
    total += price
print(f"Cart total: {total:.2f}")`,
          },
          objectives: [
            'Compose arithmetic expressions with correct precedence',
            'Format numeric output with :.2f and similar format specs',
            'Break complex formulas into named intermediate steps',
          ],
          keyTerms: [
            { term: 'Expression', def: 'Any code that evaluates to a value: 2 + 3, len(s), f"...".' },
            { term: 'Precedence', def: 'The default evaluation order of operators (** before * before +, etc.).' },
            { term: 'Format spec', def: 'Codes like :.2f inside f-strings controlling decimals, alignment, padding.' },
          ],
          misconceptions: [
            { wrong: 'You need parentheses around every operation to be safe.', right: 'Learn the real precedence: ** first, then * / // %, then + -. Parentheses are for clarity and when you deviate from it — not decoration.' },
          ],
          summary: 'Arithmetic composes into expressions; precedence follows PEMDAS-with-//-%; format with :.2f; name your intermediate results.',
          exerciseId: 'tip-splitter',
        },
        {
          id: 'py-3-2', title: 'Assignment operators and shortcuts', type: 'text', minutes: 6,
          content: P(
            'Beyond =, Python offers compound assignment: +=, -=, *=, /=, //=, %=, **=. x += 1 is exactly x = x + 1 but shorter, and every Python counter and accumulator uses it. There is no x++ in Python — += 1 is the idiom.',
            'One subtlety: augmented assignment on immutable types (numbers, strings, tuples) still rebinds the name to a new object — the same mechanics as plain assignment. On mutable types like lists, += extends in place. You will see the difference concretely in Module 7.',
            'Chained assignment works: a = b = 0 sets both. But avoid chaining with mutable defaults (a = b = [] makes both names point at the SAME list — a classic surprise bug; Module 7 explains why).',
          ),
          objectives: [
            'Use all compound assignment operators correctly',
            'State that Python has no ++/-- operators',
            'Recognize the shared-mutable-object hazard of chained assignment',
          ],
          keyTerms: [
            { term: 'Compound assignment', def: 'Operators like += that combine an operation with assignment.' },
            { term: 'Rebinding', def: 'Making a name refer to a different object (what assignment does).' },
          ],
          examples: [
            'score *= 2 (double the score), remaining -= guess (spend an attempt), line += "\n" (build text piece by piece).',
          ],
          summary: '+=, -=, *= etc. are daily tools; Python has no ++. Chained assignment with mutables shares one object — use it only with immutable values for now.',
        },
        {
          id: 'py-3-3', title: 'Comparison operators: making True and False', type: 'text', minutes: 9,
          content: P(
            'Comparisons produce booleans: == (equal), != (not equal), <, >, <=, >=. They work on numbers, strings (lexicographically: "apple" < "banana"), and most other types. Note the doubling: = assigns, == compares — one of the most common typos in programming, and Python refuses to let you write if x = 5 (a syntax error), which protects you.',
            'Python\'s comparisons chain naturally, matching mathematics: 18 <= age < 65 reads exactly like math and avoids the &&-style operators other languages need. Use it — reviewers smile when they see it.',
            'The dangerous one is float equality: never write if balance == 0.0. Because floats are approximations, use math.isclose(a, b) or compare against a tolerance. For money, use integer cents or the decimal module.',
            'Also know is: it compares identity (same object), not equality. Use it only for None and occasionally True/False. Most of the time you want ==, and using is on strings or numbers is a latent bug.',
          ),
          objectives: [
            'Use all six comparison operators and chained comparisons',
            'Choose == (equality) vs is (identity) correctly',
            'Never compare floats with ==; know the safe alternatives',
          ],
          keyTerms: [
            { term: 'Chained comparison', def: 'a < b < c evaluated as (a < b) and (b < c) in one expression.' },
            { term: 'Identity (is)', def: 'Whether two names point to the very same object.' },
            { term: 'math.isclose', def: 'The correct way to compare floats within a tolerance.' },
          ],
          misconceptions: [
            { wrong: 'is and == are interchangeable.', right: '== asks "equal values?"; is asks "same object?". Small ints and some strings may accidentally pass is, which hides bugs that explode later. Use is only with None.' },
            { wrong: 'if x = 5 is valid when I mean comparison.', right: 'Assignment is not an expression in Python — the language deliberately makes if x = 5 a syntax error so the classic C-family bug is impossible.' },
          ],
          summary: 'Comparisons make booleans; chain them like math (18 <= age < 65); floats need math.isclose, never ==; is is for None and identity only.',
          homework: 'Write a program that reads an age and prints whether the person can vote (≥ 18), can retire (≥ 65), or is of working age in between — using chained comparisons and one if/elif chain.',
        },
        {
          id: 'py-3-4', title: 'Logical operators: and, or, not', type: 'code', minutes: 10,
          content: P(
            'Logical operators combine booleans: and (both must be true), or (at least one), not (flips). They read like English: if is_student and has_coupon: applies both conditions. That English quality is why Python beginners write correct conditionals earlier than in most languages.',
            'Python\'s logical operators have a powerful quirk — they short-circuit and RETURN VALUES, not just booleans: a or b returns a if a is truthy, else b; a and b returns a if a is falsy, else b. This powers idioms you will see everywhere: name = user_input or "anonymous" (default when empty), and x and x.name (None-safe attribute access before the walrus/try patterns).',
            'Short-circuiting also matters for safety: if items and items[0] > 0 — when items is empty, and stops immediately, so the index access never runs and no IndexError occurs. Order your conditions so the cheap/safe check goes first.',
          ),
          code: {
            lang: 'python',
            snippet: `# Combining conditions reads like English
age = 20
has_id = True
if age >= 18 and has_id:
    print("Entry allowed")

# Short-circuit as a safety guard
items = []
if items and items[0] > 0:        # items[0] never runs when empty
    print("positive first element")

# The \`or\` default idiom
user_input = ""                    # imagine empty input
name = user_input or "anonymous"   # falls back when falsy
print("Hello,", name)

# not flips truthiness
is_logged_in = False
if not is_logged_in:
    print("Please log in first")`,
          },
          objectives: [
            'Combine conditions with and / or / not',
            'Explain short-circuit evaluation and use it for safe guards',
            'Use the `x or default` fallback idiom',
          ],
          keyTerms: [
            { term: 'Short-circuit', def: 'Evaluation stops as soon as the result is known; and needs a falsy, or needs a truthy.' },
            { term: 'Truthiness', def: 'Every value is truthy except falsy ones: False, None, 0, "", [], {}, set().' },
          ],
          misconceptions: [
            { wrong: 'and/or always return True or False.', right: 'They return one of the OPERANDS. 0 or "x" is "x"; 5 and 7 is 7. Truthiness, not strict booleans, drives them.' },
            { wrong: 'You need to check len(items) > 0 before indexing.', right: 'Just `if items and ...` — empty containers are falsy, and short-circuit makes the second condition run only when safe.' },
          ],
          summary: 'and/or/not read like English and return operands (short-circuit). Exploit truthiness: `if items and items[0]` guards safely, `x or default` supplies fallbacks.',
          exerciseId: 'login-gate',
        },
        {
          id: 'py-3-5', title: 'Membership and identity operators', type: 'text', minutes: 8,
          content: P(
            'The membership operator in asks whether a value is inside a collection: "a" in "banana" is True, 3 in [1, 2, 3] is True, "key" in {"key": 1} checks dictionary keys. Its partner not in covers the negation. Membership tests replace whole loops for the common "is this here?" question — write if target in items instead of scanning manually.',
            'Complexity matters once data grows: in on a list scans item by item (slow for 1,000,000 items); in on a set or dict key is near-instant regardless of size. Choosing a set over a list purely for membership checking is a standard professional optimization.',
            'The identity operator is you already met: x is y and x is not y compare object identity. Their one legitimate everyday use is None-checking: if result is None. Everything else should be ==.',
          ),
          objectives: [
            'Use in / not in across strings, lists, sets and dict keys',
            'Choose sets/dicts when membership testing dominates',
            'Restrict is / is not to None checks',
          ],
          keyTerms: [
            { term: 'Membership (in)', def: 'Tests whether a value occurs inside a collection or substring in a string.' },
            { term: 'Identity (is)', def: 'Tests whether two references point to the same object.' },
          ],
          examples: [
            'Validation: if choice not in ["y", "n"]: reject — far clearer than choice != "y" and choice != "n".',
            'Banned-words filter: convert the banned list to a set, then word in banned_set runs at constant speed even with a million banned words.',
          ],
          misconceptions: [
            { wrong: 'in on a dict searches the values.', right: 'dict membership tests KEYS only. For values use in d.values().' },
          ],
          summary: 'in / not in answer "is this here?" — on sets and dict keys it is blazing fast, so choose the right collection when membership dominates. Reserve is for None.',
        },
        {
          id: 'py-3-6', title: 'Operator precedence and reading complex expressions', type: 'text', minutes: 8,
          content: P(
            'When an expression contains several operators, precedence decides the order. High to low, the practical core: parentheses → ** → * / // % → + - → comparisons (< <= ==…) → not → and → or. Assignment sits at the bottom. You do not need the whole table — you need the shape: math binds tight, comparisons looser, logic loosest, and parentheses always win.',
            'The professional rule: use parentheses for anything you had to think about for more than a second. Code is read 10x more than written, and explicit parens are free.',
            'A worked reading: not a or b and c means (not a) or (b and c) — and binds before or, not binds tightest of the logic operators. When mixed types appear (age >= 18 and has_id), each comparison forms a boolean first, then the logic combines them — which is exactly why comparisons sit above and/or.',
            'The conditional expression (ternary) completes the toolkit: status = "adult" if age >= 18 else "minor". A whole if/else in one expression — perfect for simple assignments, unreadable when nested.',
          ),
          objectives: [
            'Order operators correctly without consulting a table',
            'Parenthesize complex expressions deliberately',
            'Use the ternary conditional expression for simple cases',
          ],
          keyTerms: [
            { term: 'Precedence', def: 'Which operator binds first: () > ** > * / > + - > comparisons > not > and > or.' },
            { term: 'Ternary / conditional expression', def: 'value_if_true if condition else value_if_false.' },
          ],
          examples: [
            'parity = "even" if n % 2 == 0 else "odd" — a one-line classifier.',
            'bonus = base * 1.2 if rating > 4.5 else base — readable only because it is a single simple condition; two conditions deserve a real if statement.',
          ],
          misconceptions: [
            { wrong: 'Memorizing the full precedence table is required.', right: 'Learn the shape and parenthesize doubt. Even senior engineers parenthesize mixed logic — clarity beats cleverness.' },
          ],
          summary: 'Math binds tight, comparisons form booleans, logic combines loosest, parentheses always win. Use ternary for one-line simple conditionals only.',
        },
        {
          id: 'py-3-7', title: 'Module 3 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'What does this expression evaluate to?\n\nx = 0 or "default"\ny = x and 5\nprint(y)',
            options: ['0', '"default"', '5', 'True'],
            correct: 2,
            explanation: '0 is falsy, so `0 or "default"` returns "default" (x = "default"). "default" is truthy, so `"default" and 5` returns the right operand, 5. Logical operators return operands, not booleans.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 4 ═══════════════
    {
      id: 'py-m4', title: 'Conditional Statements',
      lessons: [
        {
          id: 'py-4-1', title: 'if statements: the first decision', type: 'code', minutes: 10,
          content: P(
            'The if statement runs a block only when its condition is True — the moment programs stop being scripts and start being decision-makers. The shape: if condition:, newline, indented block. The colon is required; the indentation is the block.',
            'Conditions can be any expression; Python tests its truthiness. So if items: means "if the list is non-empty", if name: means "if the string is non-empty" — the idiomatic form, more Pythonic than if len(items) > 0.',
            'Indentation rule of thumb: the block continues at the same indent until a line returns to the outer level. Editors handle this; just never mix tabs and spaces.',
          ),
          code: {
            lang: 'python',
            snippet: `temperature = 31

if temperature > 30:
    print("It is hot — drink water.")
    print("Wear light clothes.")

# Conditions test truthiness, not just booleans
message = ""
if message:
    print("New message:", message)   # skipped: "" is falsy
else:
    print("No new messages.")

# Indentation ends the block
print("This always runs (back at outer level)")`,
          },
          objectives: [
            'Write if statements with correct colon and indentation',
            'Use truthiness directly in conditions',
            'Control block boundaries with indentation',
          ],
          keyTerms: [
            { term: 'if statement', def: 'Runs its block only when the condition is truthy.' },
            { term: 'Condition', def: 'The expression after if — its truthiness decides.' },
          ],
          misconceptions: [
            { wrong: 'if needs parentheses around the condition like in C.', right: 'Python drops the parens: if x > 5: is complete. Parens are legal but non-idiomatic.' },
          ],
          summary: 'if condition: + indented block. Conditions use truthiness — if items and if name are the idiomatic forms. Blocks end when indentation returns to the outer level.',
          exerciseId: 'grade-letter',
        },
        {
          id: 'py-4-2', title: 'if-else and elif: branching properly', type: 'text', minutes: 11,
          content: P(
            'else catches every case the if missed — but only ONE branch ever runs per if/else chain. elif (else-if) adds intermediate branches, checked top to bottom, and the first True condition wins; everything after it is skipped. This "first match wins, then stop" rule is the key to predicting control flow.',
            'Grade classification is the canonical example: score >= 90 → A, elif >= 80 → B, and so on. Notice the order matters — >= 90 must come before >= 80, because a 95 also satisfies >= 80. Write branches from most specific/most restrictive to least.',
            'A chain of ifs (not elif) is different: EVERY condition is tested independently, and multiple blocks can run. Use separate ifs only when the conditions are independent decisions, not cases of one decision. Choosing if vs elif wrongly is the most common conditional bug.',
            'else is optional, but a final else that handles or reports the unexpected case is good defensive practice: "unrecognized input" beats silent nothing.',
          ),
          objectives: [
            'Build if/elif/else chains where exactly one branch runs',
            'Order branches from most to least specific',
            'Distinguish an elif chain from independent ifs',
          ],
          keyTerms: [
            { term: 'elif', def: 'Another branch tested only when all previous branches were false.' },
            { term: 'else', def: 'The catch-all branch when no condition matched.' },
            { term: 'Mutually exclusive branches', def: 'A chain where at most one block can run.' },
          ],
          misconceptions: [
            { wrong: 'elif and a second if do the same thing.', right: 'if/elif/else stops at the first True; separate ifs test everything. elif = "otherwise, maybe this"; if = "independently, also check this".' },
            { wrong: 'The order of conditions in a chain does not matter.', right: 'It matters enormously: put the general condition first and it swallows the specific cases. Order from strictest to loosest.' },
          ],
          examples: [
            'Ticket pricing: age < 6 → free; age < 18 → half; age < 65 → full; else → senior discount. Any age matches exactly one branch.',
          ],
          summary: 'First True branch wins, the rest of the chain is skipped. Order specific → general. Use elif for cases of ONE decision, separate ifs only for independent decisions. Add a defensive final else.',
          homework: 'Write a BMI classifier: < 18.5 underweight, < 25 healthy, < 30 overweight, else obese. Test it with 17, 22, 27, 35.',
        },
        {
          id: 'py-4-3', title: 'Nested conditions and multiple conditions', type: 'code', minutes: 11,
          content: P(
            'Nesting puts an if inside another if — decisions that depend on earlier decisions. Loan approval is the classic: first check income, then (inside) credit score. But two levels of nesting are usually the practical ceiling; deeper nesting reads like a staircase of doom.',
            'The flat alternative is combining conditions with and/or: if income >= 30000 and credit >= 700. Most nested ifs collapse into one flatter conditional with logical operators — prefer flat when the branches are simple, use nesting when each level has its own substantial logic.',
            'Early returns (inside functions) or guard clauses are the third pattern: instead of nesting the happy path inside many ifs, reject invalid cases immediately and keep the main logic at the left margin. Module 8 makes this a habit; notice the shape now.',
          ),
          code: {
            lang: 'python',
            snippet: `# Nested: each level depends on the previous
income = 42000
credit = 710

if income >= 30000:
    if credit >= 700:
        print("Loan approved")
    else:
        print("Denied: credit too low")
else:
    print("Denied: income too low")

# Flat equivalent with combined conditions
if income >= 30000 and credit >= 700:
    print("Loan approved (flat version)")
elif income < 30000:
    print("Denied: income too low")
else:
    print("Denied: credit too low")`,
          },
          objectives: [
            'Write nested conditionals for dependent decisions',
            'Refactor simple nesting into flat combined conditions',
            'Know when nesting is genuinely clearer than flattening',
          ],
          keyTerms: [
            { term: 'Nesting', def: 'An if inside another if — dependent decisions.' },
            { term: 'Guard clause', def: 'An early exit that rejects invalid input, keeping main logic flat.' },
          ],
          misconceptions: [
            { wrong: 'Nested ifs are more professional / more powerful.', right: 'Deep nesting is harder to read and test. Professionals flatten with and/or and guard clauses; two levels is a sane ceiling.' },
          ],
          summary: 'Nesting models dependent decisions; flat and/or combinations model simultaneous requirements. Prefer flat when logic is simple — and meet guard clauses properly in Module 8.',
        },
        {
          id: 'py-4-4', title: 'Practical decision-making problems', type: 'code', minutes: 12,
          content: P(
            'Theory becomes skill through problems. The three decision archetypes: classification (map inputs to categories — grades, BMI, risk tiers), validation (accept or reject input with reasons — passwords, forms), and state machines (behavior depends on the current state — traffic lights, game menus). Master these three and 90% of real conditional logic is variations.',
            'Validation deserves emphasis: every user-facing decision point is a validation. Check everything: range (age 0-120), membership (choice in allowed set), consistency (end date after start date). Report SPECIFIC failures — "password needs 8+ characters" beats "invalid input" — because users can act on the first and cannot on the second.',
            'Walk through the worked example: it validates a password candidate with several independent rules. Notice how each rule is one clear if producing one clear message — small, testable, readable.',
          ),
          code: {
            lang: 'python',
            snippet: `password = "Tr0ub4dor"

if len(password) < 8:
    print("Too short: need at least 8 characters")
elif password.islower() or password.isupper():
    print("Weak: mix upper and lower case")
elif not any(c.isdigit() for c in password):
    print("Weak: add at least one digit")
elif " " in password:
    print("Invalid: spaces not allowed")
else:
    print("Password accepted")

# Classification with a mapping table — the scalable pattern
score = 87
bands = [(90, "A"), (80, "B"), (70, "C"), (60, "D")]
grade = "F"
for cutoff, letter in bands:
    if score >= cutoff:
        grade = letter
        break
print("Grade:", grade)`,
          },
          objectives: [
            'Recognize the classification, validation and state-machine archetypes',
            'Write specific, actionable validation messages',
            'Use data-driven classification instead of long if-chains',
          ],
          keyTerms: [
            { term: 'Validation', def: 'Checking inputs for correctness with specific, actionable feedback.' },
            { term: 'State', def: 'The current situation a program tracks (logged in/out, game phase…).' },
            { term: 'Data-driven logic', def: 'Replacing if-chains with table lookups over rules data.' },
          ],
          misconceptions: [
            { wrong: 'More if statements = more logic = better program.', right: 'Professionals move rules into data (lists, dicts) so logic shrinks and rules become editable content. Compare the two grade approaches above.' },
          ],
          summary: 'Real conditional logic is three archetypes: classification, validation, state. Write specific error messages, validate everything from users, and prefer data-driven rules over long if-chains.',
          exerciseId: 'grade-letter',
        },
        {
          id: 'py-4-5', title: 'Module 4 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'x = 75. How many print statements run?\n\nif x > 90:\n    print("A")\nif x > 70:\n    print("B")\nelif x > 60:\n    print("C")\nelse:\n    print("D")',
            options: ['1', '2', '3', '4'],
            correct: 1,
            explanation: '"B" and "C" are an if/elif pair: x > 70 is True so "B" prints and elif is skipped. But the "A" if is a SEPARATE statement — x > 90 is false so it does not run. Total: exactly one print ("B"). Mixing standalone if with if/elif chains is the trap.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 5 ═══════════════
    {
      id: 'py-m5', title: 'Loops',
      lessons: [
        {
          id: 'py-5-1', title: 'for loops: repeat for each item', type: 'code', minutes: 11,
          content: P(
            'The for loop repeats a block once per item in a sequence: for item in collection:. It works over lists, strings, ranges, dicts and more — anything iterable. You never manage a counter manually; Python hands you each item directly.',
            'range() is the loop\'s best friend: range(5) yields 0-4, range(1, 6) yields 1-5, range(0, 10, 2) yields 0,2,4,6,8. Memorize these three forms — they generate the number sequences loops need.',
            'Accumulation is THE loop pattern: start a variable before the loop, update it inside, use it after. Sums, counts, maximums, built strings — every one is total = 0 then total += x. When you see a loop question, ask: what am I accumulating?',
          ),
          code: {
            lang: 'python',
            snippet: `# Direct iteration — the Python way
scores = [88, 92, 79, 95]
for s in scores:
    print("Score:", s)

# range gives number sequences
for i in range(3):
    print("Attempt", i + 1)

# THE pattern: accumulation
total = 0
best = scores[0]
for s in scores:
    total += s
    if s > best:
        best = s
print(f"Total {total}, average {total / len(scores):.1f}, best {best}")

# Iterating a string: characters one by one
for ch in "PYTHON":
    print(ch, end=" ")`,
          },
          objectives: [
            'Loop over any iterable with for',
            'Generate sequences with all three range() forms',
            'Apply the accumulation pattern (sum/count/max)',
          ],
          keyTerms: [
            { term: 'for loop', def: 'Repeats a block once per item in an iterable.' },
            { term: 'Iterable', def: 'Anything you can loop over: list, string, range, dict…' },
            { term: 'Accumulation pattern', def: 'Initialize before, update inside, use after.' },
          ],
          misconceptions: [
            { wrong: 'You need to write i = 0; while i < n; i += 1 like in C.', right: 'Direct iteration is the Python way: for s in scores. Use range only when you genuinely need numbers (indexes, counts, sequences).' },
          ],
          summary: 'for item in iterable: — no manual counters. range(start, stop, step) makes number sequences. The accumulation pattern (init → update → use) is the single most reused loop shape in programming.',
          exerciseId: 'sum-list',
        },
        {
          id: 'py-5-2', title: 'while loops: repeat while a condition holds', type: 'text', minutes: 11,
          content: P(
            'The while loop repeats as long as its condition stays True — you do NOT know in advance how many times it will run. That makes it the right tool for: input until valid, retry until success, process until a sentinel value, and simulations that run until a state changes.',
            'Every while loop needs three parts: initialization (set up the condition variable before), the condition, and progress INSIDE the body (something must move the condition toward False). Miss the progress and you have written an infinite loop — the program runs forever (or until you interrupt it). This is the #1 while-loop bug.',
            'Sentinel loops read input until a special "stop" value: while line != "quit": .... Input-validation loops ask again until the answer passes: while not valid: answer = input(...). Both patterns appear in every real program.',
            'Prefer for when you know the count, while when you know the stop condition. If you find yourself maintaining an index counter inside a while just to walk a list, replace it with a for.',
          ),
          objectives: [
            'Choose while vs for correctly',
            'Write the three required parts: init, condition, progress',
            'Build sentinel and input-validation loops',
          ],
          keyTerms: [
            { term: 'while loop', def: 'Repeats while its condition is truthy — count unknown in advance.' },
            { term: 'Infinite loop', def: 'A loop whose condition never becomes false.' },
            { term: 'Sentinel value', def: 'A special input meaning "stop" (like "quit" or -1).' },
          ],
          misconceptions: [
            { wrong: 'while is just a for with manual counting.', right: 'while expresses "until something changes" — event-driven repetition. It models a different problem class, not a different syntax for the same thing.' },
            { wrong: 'A tight loop without sleep is efficient.', right: 'A tight retry loop hammers a CPU or network. Real code adds delays, limits attempts, or uses events (e.g. exponential backoff, max retries). Note the attempt limiter in the homework.' },
          ],
          examples: [
            'Game loop: while not game_over: update(); render() — the frame of nearly every game.',
            'Password retry: attempts = 0; while attempts < 3: guess = input(...); if guess == secret: break; attempts += 1.',
          ],
          summary: 'while repeats until a condition flips: initialize, test, and ALWAYS progress inside the body. Choose it for unknown counts (input, retries, simulations); choose for for known sequences.',
          homework: 'Write a number-guessing game: the program picks a secret number (hardcode 42), and loops asking for guesses, replying "too high"/"too low", until correct — with a maximum of 7 attempts and a "game over" message when they run out.',
        },
        {
          id: 'py-5-3', title: 'break, continue and pass', type: 'code', minutes: 10,
          content: P(
            'Three small statements control loops from inside. break exits the loop immediately — done, no more iterations, even if items remain. continue skips the REST of this iteration and jumps to the next one — the loop continues, just without finishing this round. pass does nothing at all — a placeholder where Python syntactically requires a statement.',
            'break is for "found it, stop searching" — the early-exit pattern. continue is for "skip invalid items, process the rest" — the filtering pattern. Together they replace most flag variables beginners reach for.',
            'A caution on continue: it can hide the loop\'s progress logic, since the update code at the bottom of the body is skipped too. A while loop with continue MUST still advance its condition somewhere — otherwise continue recreates the infinite-loop bug.',
          ),
          code: {
            lang: 'python',
            snippet: `# break: stop as soon as the target is found
for n in [4, 8, 15, 16, 23]:
    if n == 16:
        print("Found 16 — stopping.")
        break
    print("Checked", n)

# continue: skip what does not qualify
for n in range(10):
    if n % 2 == 0:
        continue            # skip evens entirely
    print("Odd number:", n)

# pass: a syntactically-required no-op
def todo_later():
    pass                    # body required; nothing to do yet

# while + continue: progress BEFORE the continue
attempts = 0
while attempts < 3:
    attempts += 1           # advance first — never after continue
    if attempts == 2:
        continue            # skip round 2 only
    print("Round", attempts)`,
          },
          objectives: [
            'Use break for early exit and continue for skipping',
            'Know pass as a syntactic placeholder',
            'Keep while-loop progress safe from continue',
          ],
          keyTerms: [
            { term: 'break', def: 'Immediately exits the innermost loop.' },
            { term: 'continue', def: 'Skips the rest of this iteration.' },
            { term: 'pass', def: 'A statement that does nothing — fills syntactic gaps.' },
          ],
          misconceptions: [
            { wrong: 'continue restarts the loop from the beginning.', right: 'It skips only the remaining lines of the CURRENT iteration; the loop then proceeds with the next item normally.' },
            { wrong: 'break exits all nested loops.', right: 'Only the innermost one. To exit outer loops too, restructure with a function return or a flag (Module 8 shows the clean way).' },
          ],
          summary: 'break = stop the loop; continue = skip this round; pass = do nothing, deliberately. Early-exit on found, skip invalid items, and keep while-loop progress above any continue.',
        },
        {
          id: 'py-5-4', title: 'Nested loops and loop patterns', type: 'text', minutes: 12,
          content: P(
            'A loop inside a loop is nested iteration: for each row, for each cell in the row. The inner loop runs COMPLETELY for every single outer iteration — a 3×4 table means 3 outer × 4 inner = 12 inner runs. Multiply, do not add; that product is why nested loops get expensive fast.',
            'The essential patterns: the counter pattern (count matches), the accumulator pattern (sum/average), the max/min pattern (best-so-far), the filter pattern (keep what passes), the search pattern (break when found), and the builder pattern (construct a new list/string from old data). You can solve most beginner loop problems by naming which pattern it is.',
            'The multiplication table and the triangle printer are the classic nested-loop drills. The triangle printer hides a subtlety: inner loops can depend on the outer variable (range(i + 1) depends on i) — the inner sequence reshapes per outer iteration.',
            'When loops nest, name variables by level: row/col, outer/inner, i/j — and keep the inner body small. If the inner logic grows beyond a few lines, extract it into a function (Module 8).',
          ),
          objectives: [
            'Predict nested-loop iteration counts',
            'Apply counter, accumulator, filter, search and builder patterns',
            'Write inner loops whose range depends on the outer variable',
          ],
          keyTerms: [
            { term: 'Nested loop', def: 'A loop inside another loop — inner completes per outer iteration.' },
            { term: 'Filter pattern', def: 'Keep only items passing a test, building a result.' },
            { term: 'Builder pattern', def: 'Construct new data from old by looping.' },
          ],
          examples: [
            'Times table: for i in 1..9: for j in 1..9: print(i*j). 81 inner iterations.',
            'Triangle: for i in range(1, 6): print("*" * i) — or a nested loop building row by row.',
          ],
          misconceptions: [
            { wrong: 'Nested loops are always bad/slow.', right: 'They are the natural shape of tables, grids, and pairwise work. They only become a problem when the data is large — then algorithm choice (hashing, sorting) replaces brute-force nesting.' },
          ],
          summary: 'Nested loops multiply iteration counts. Learn the six patterns — counter, accumulator, max/min, filter, search, builder — and most loop problems name themselves. Inner range may depend on the outer variable.',
          exerciseId: 'fizzbuzz',
        },
        {
          id: 'py-5-5', title: 'Guided exercises: five loop drills', type: 'code', minutes: 15,
          content: P(
            'Work these five drills in order in the Practice Lab — each isolates one pattern from this module. Cover the sample solution, write your own, then compare. The first four link directly to graded lab exercises.',
            'Drill 1 (accumulate): sum a list — linked below. Drill 2 (filter): count only passing scores. Drill 3 (string, builder): reverse a string with slicing (then WITHOUT slicing, using a loop, to feel the builder pattern). Drill 4 (mixed conditions): FizzBuzz — modulo logic inside a loop. Drill 5 (while): the guessing game from your Module 5 homework.',
            'When stuck, do not jump to the solution — state which pattern the drill is, write the init line, write the update line, and the loop almost writes itself.',
          ),
          code: {
            lang: 'python',
            snippet: `# Drill 2 — filter pattern (cover and rewrite yourself)
scores = [88, 45, 92, 61, 30, 77]
passing = 0
for s in scores:
    if s >= 60:
        passing += 1
print(f"{passing}/{len(scores)} passed")

# Drill 3 — builder pattern without slicing
word = "skillquest"
reversed_word = ""
for ch in word:
    reversed_word = ch + reversed_word   # prepend → reverses
print(reversed_word)

# Drill 4 — FizzBuzz skeleton (finish it in the lab)
for n in range(1, 16):
    if n % 15 == 0:
        print("FizzBuzz")
    # your elif branches here...`,
          },
          objectives: [
            'Apply each loop pattern to a concrete drill',
            'Move between loop patterns fluently',
          ],
          summary: 'Five drills, five patterns. The lab grades drills 1, 3 and 4 — do them yourself first; the code tracer shows exactly how the variables move.',
          exerciseId: 'reverse-string',
        },
        {
          id: 'py-5-6', title: 'Module 5 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'What does this print?\n\nfor i in range(2):\n    for j in range(3):\n        if j == 1:\n            continue\n        print(i, j)',
            options: [
              '0 0, 0 1, 0 2, 1 0, 1 1, 1 2',
              '0 0, 0 2, 1 0, 1 2',
              '0 0, 1 0',
              'Nothing — continue exits the loops',
            ],
            correct: 1,
            explanation: 'The inner loop runs j = 0,1,2 for each i. When j == 1, continue skips the print. So per outer iteration only (i,0) and (i,2) print: 0 0, 0 2, 1 0, 1 2. continue skips the rest of one inner iteration only.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 6 ═══════════════
    {
      id: 'py-m6', title: 'Strings Deep Dive',
      lessons: [
        {
          id: 'py-6-1', title: 'String creation, indexing and slicing', type: 'code', minutes: 12,
          content: P(
            'A string is a sequence of characters, and sequences are accessed by position. Indexing picks one character: s[0] is the first, s[-1] is the last — negative indexes count from the end, a small Python elegance that saves constant len(s) - 1 arithmetic.',
            'Slicing picks a subsequence with s[start:stop:step]. The crucial rule: stop is EXCLUDED. s[1:4] takes indexes 1, 2, 3. Omit parts and Python fills sensibly: s[:3] from the start, s[3:] to the end, s[:] the whole string (a copy). The step enables every-second-character (s[::2]) and the famous reversal (s[::-1]).',
            'Out-of-range indexing crashes (IndexError), but out-of-range slicing does NOT — s[2:99] quietly stops at the end. This friendly asymmetry is worth remembering.',
          ),
          code: {
            lang: 'python',
            snippet: `s = "PYTHON"

# Indexing: from the front and from the back
print(s[0], s[1])     # P Y
print(s[-1], s[-2])   # N O

# Slicing: start included, stop EXCLUDED
print(s[1:4])    # YTH
print(s[:3])     # PYT
print(s[3:])     # HON

# Step: stride and reversal
print(s[::2])    # PTO
print(s[::-1])   # NOHTYP

# Indexing crashes out of range; slicing never does
print(s[2:99])   # THON — silently clamped`,
          },
          objectives: [
            'Index strings from front (s[0]) and back (s[-1])',
            'Slice with the start-included/stop-excluded rule',
            'Use step for striding and reversal; predict clamping behavior',
          ],
          keyTerms: [
            { term: 'Index', def: 'The integer position of a character, from 0 (or -1 from the end).' },
            { term: 'Slice', def: 's[start:stop:step] — a subsequence; stop is excluded.' },
            { term: 'Clamping', def: 'Slicing beyond the end silently stops at the boundary.' },
          ],
          misconceptions: [
            { wrong: 's[1:4] includes the 4th character.', right: 'Stop is always excluded — indexes 1,2,3 only. (This mirrors range() and keeps start/stop arithmetic consistent.)' },
            { wrong: 's[0] and s[0:1] are the same thing.', right: 's[0] is a single character string; they compare equal but s[1:4] returns a string while an index returns one character — same type here, but the habit matters for lists-of-lists.' },
          ],
          summary: 'Index with 0 or -1; slice start:stop:step with stop excluded; [::-1] reverses; slicing clamps, indexing crashes. These three lines of power appear in every data-cleaning script you will ever write.',
          exerciseId: 'reverse-string',
        },
        {
          id: 'py-6-2', title: 'String methods: the everyday toolbox', type: 'code', minutes: 13,
          content: P(
            'Python strings ship ~40 methods; you need a dozen daily and can look up the rest. Group them: case (lower, upper, title, capitalize, swapcase); cleaning (strip — removes surrounding whitespace, the most-used method in data work; lstrip, rstrip; replace); testing (startswith, endswith, isdigit, isalpha, in); searching (find returns an index or -1; index raises on missing — prefer find when absence is normal); splitting/joining (split breaks on whitespace by default, or any separator; join merges a list with a separator).',
            'Methods chain naturally: raw.strip().lower().split(",") — clean, normalize, split in one expression. And because strings are immutable, every method RETURNS a new string — assign the result or it evaporates.',
            'join deserves special attention for its backwards feel: ",".join(names), separator first. It is also far faster than building strings with + in a loop (which recreates the whole string every iteration).',
          ),
          code: {
            lang: 'python',
            snippet: `raw = "  Ada Lovelace,  Analyst  "
clean = raw.strip()
print(clean.upper())
print(clean.replace("Analyst", "Programmer"))

# Testing methods return booleans
print("42".isdigit(), "abc".isalpha(), "py3".isalnum())

# find vs index: -1 vs exception
print(clean.find("Lovelace"))    # 4
print(clean.find("Turing"))      # -1 — absence is data, not a crash

# split and join
csv = "ada,aya,therena"
names = csv.split(",")
print(names)
print(" | ".join(names))         # join: separator first!`,
          },
          objectives: [
            'Use the twelve daily string methods fluently',
            'Chain methods for cleaning pipelines',
            'Choose find vs index; split vs join correctly',
          ],
          keyTerms: [
            { term: 'strip()', def: 'Removes whitespace (or given chars) from both ends.' },
            { term: 'replace(old, new)', def: 'Returns a copy with occurrences swapped.' },
            { term: 'split / join', def: 'Break a string into a list / merge a list into a string.' },
            { term: 'Method chaining', def: 'Applying methods to results: s.strip().lower().' },
          ],
          misconceptions: [
            { wrong: 's.strip() removes spaces inside the string.', right: 'strip only trims the two ENDS. Interior spaces stay; use replace(" ", "") if you truly need interior removal (rare).' },
            { wrong: 'join is called on the list: names.join(",").', right: 'It is the separator\'s method: ",".join(names). Backwards at first, second nature after a week.' },
          ],
          summary: 'Twelve methods cover daily string work: case, strip, replace, startswith/endswith, isdigit, find, split, join. Chain them; remember immutability (capture results); join is the separator\'s method.',
          exerciseId: 'count-vowels',
        },
        {
          id: 'py-6-3', title: 'Formatting: f-strings, alignment and numbers', type: 'text', minutes: 10,
          content: P(
            'f-strings (formatted string literals) are Python\'s one true formatting tool since 3.6: prefix f, embed any expression in braces, optionally with a format spec after a colon. f"{name} scored {score}" needs nothing more for most output.',
            'The format-spec mini-language you actually need: :.2f fixes decimals (money), :, adds thousands separators (1,234,567), :>10 right-aligns in 10 chars, :<10 left-aligns, :^10 centers, :05 pads with zeros. Combine: f"{total:>10,.2f}" — aligned, grouped, two-decimal money.',
            'For reports and tables, alignment is the difference between professional and sloppy: headers and rows formatted with the same width spec line up perfectly in monospace output. In the Lab\'s console this makes your tables look designed.',
            'Two older tools exist — str.format() and % formatting — you will meet them reading old code, but write f-strings in everything new.',
          ),
          objectives: [
            'Format numbers with precision, separators and padding',
            'Align columns for readable table output',
            'Read legacy .format() and %-formatting when encountered',
          ],
          keyTerms: [
            { term: 'Format spec', def: 'The code after : inside braces: .2f, , >10, 05…' },
            { term: 'Alignment', def: '< left, > right, ^ center, with a width.' },
            { term: 'Precision', def: 'Digits after the decimal point (.2f = two).' },
          ],
          examples: [
            'f"{price:>8.2f}" — an 8-wide, right-aligned, 2-decimal price column.',
            'f"{population:,}" — 1400000000 renders as 1,400,000,000.',
          ],
          misconceptions: [
            { wrong: 'Formatting changes the number\'s value.', right: 'Format specs only change DISPLAY. round(x, 2) changes the value (still float, still approximate); f"{x:.2f}" changes only the text.' },
          ],
          summary: 'f-strings + a handful of specs — .2f, comma grouping, alignment widths — produce professional output. Display formatting never alters the underlying value.',
          homework: 'Print a 3-line receipt: item names left-aligned in 14 chars, prices right-aligned in 8 chars with 2 decimals, and a total line with thousands separators.',
        },
        {
          id: 'py-6-4', title: 'Practical string problems', type: 'code', minutes: 14,
          content: P(
            'These five problem types cover most interview-style and real-world string work: palindrome checking (compare with reverse), vowel counting (membership loop — a graded lab exercise), word counting and frequency (split + dict), initial extraction ("Ada Lovelace" → "A.L."), and cleanup of messy data (strip, lower, replace in sequence).',
            'Frequency counting is a preview of Module 7: an empty dict, then for each word: counts[word] = counts.get(word, 0) + 1. The .get(key, default) pattern is the single most reused dictionary idiom — learn it here, reuse it fifty times.',
            'Method for the harder problems: solve by hand on paper for one small example first, write the steps in English, then translate each step to one line of Python. Every step that is hard to say in English is hard to code.',
          ),
          code: {
            lang: 'python',
            snippet: `# Palindrome: compare string with its reverse
def is_palindrome(s):
    s = s.lower().replace(" ", "")
    return s == s[::-1]

print(is_palindrome("Level"))     # True

# Word frequency: the dict + .get pattern
sentence = "the cat and the dog and the bird"
counts = {}
for word in sentence.split():
    counts[word] = counts.get(word, 0) + 1
print(counts)

# Initials: split, take first char, join with dots
full_name = "Ada Lovelace"
initials = ".".join(w[0] for w in full_name.split()) + "."
print(initials)   # A.L.`,
          },
          objectives: [
            'Solve the five classic string problem types',
            'Use dict.get(key, default) for frequency counting',
            'Translate hand-solved steps into code',
          ],
          keyTerms: [
            { term: 'Palindrome', def: 'Text reading identically forwards and backwards.' },
            { term: 'Frequency count', def: 'How often each item occurs — dict of item → count.' },
          ],
          summary: 'Palindromes (reverse comparison), frequencies (split + dict.get), initials (split + join), messy-data cleaning (strip/lower/replace chains) — the four string skills you will reuse weekly.',
          exerciseId: 'count-vowels',
        },
        {
          id: 'py-6-5', title: 'Module 6 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 's = "data science". What is s[::2]?',
            options: ['"data science"', '"dt cec"', '"aacin"', '"ecneics atad"'],
            correct: 1,
            explanation: 's[::2] takes every second character starting at index 0: d(0) t(2) space(4) c(6) e(8) c(10) — "dt cec". The step slice walks the string in strides of 2.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 7 ═══════════════
    {
      id: 'py-m7', title: 'Data Structures',
      lessons: [
        {
          id: 'py-7-1', title: 'Lists: ordered, mutable, everything', type: 'code', minutes: 13,
          content: P(
            'The list is Python\'s workhorse — an ordered, mutable collection of anything: numbers, strings, even other lists. Create with [1, 2, 3] or list(...). Indexing and slicing work exactly as on strings (Module 6), but lists are MUTABLE: scores[0] = 100 changes the list in place, and methods like append, insert, remove, sort modify it directly and return None.',
            'That last point causes a legendary bug: print(scores.sort()) prints None — sort() sorts in place and returns nothing. If you need a sorted copy, use sorted(scores) (built-in) or scores.copy().sort(). Same trap: reversed() vs reverse(), and the result of append (None) being assigned back.',
            'Know the daily methods cold: append (add to end), insert(i, x), remove (first match), pop (remove by index, returns the value), index (find position), count, sort, reverse, and the operators + (concatenate) and * (repeat). Plus the membership test in, and len, min, max, sum.',
          ),
          code: {
            lang: 'python',
            snippet: `scores = [88, 92, 79]
scores.append(95)          # add to end
scores.insert(0, 100)        # add at position 0
print(scores)                # [100, 88, 92, 79, 95]

# Mutating methods return None — the classic trap
result = scores.sort()
print(result)                # None! scores itself is sorted now

# Use sorted() when you need a copy
original = [3, 1, 2]
ordered = sorted(original)
print(original, ordered)     # [3,1,2] [1,2,3]

# remove / pop / index / count
scores.remove(79)            # removes first 79
last = scores.pop()          # removes and returns last
print(last, scores)

# Lists of anything, including lists
matrix = [[1, 2], [3, 4]]
print(matrix[1][0])          # 3`,
          },
          objectives: [
            'Use the daily list methods and predict in-place vs copy semantics',
            'Avoid the sort()/append() returns-None trap',
            'Nest lists for tables and matrices',
          ],
          keyTerms: [
            { term: 'list', def: 'Ordered, mutable collection; the default container.' },
            { term: 'in-place method', def: 'Mutates the object and returns None (sort, reverse, append…).' },
            { term: 'sorted()', def: 'Built-in returning a NEW sorted list, leaving the original alone.' },
          ],
          misconceptions: [
            { wrong: 'scores = scores.sort() keeps the sorted list.', right: 'sort() returns None — scores becomes None and the data is lost. Call scores.sort() bare, or use sorted(scores) for a copy.' },
            { wrong: 'Two lists assigned together stay independent.', right: 'a = b makes both names point to the SAME list; changing one changes the "other". Copy with b = a.copy() (or list(a), or a[:]).' },
          ],
          summary: 'Lists are ordered and mutable. Methods mutate in place and return None (the sort() trap); sorted() copies. Assigning a list copies the REFERENCE, not the data — use .copy().',
          exerciseId: 'second-largest',
        },
        {
          id: 'py-7-2', title: 'Tuples and when immutability wins', type: 'text', minutes: 8,
          content: P(
            'A tuple is an immutable list: (1, 2, 3). Everything lists do except mutation — no append, no item assignment, no sort. Parentheses are actually optional (coordinates = 3, 4 works; the comma makes the tuple) but always write them for clarity.',
            'Why give up mutation? Three professional reasons. First, safety: passing a tuple guarantees a function cannot accidentally modify your data. Second, as dictionary keys and set members (Module 7 continues) — only immutable values can be hashed, so (lat, lng) can key a location dict while [lat, lng] cannot. Third, intent: a tuple tells the reader "this is a fixed record".',
            'Tuple unpacking is the killer feature: x, y = point; name, score = ("Ada", 95); and the swap a, b = b, a you met in Module 2. Functions returning multiple values return one tuple, unpacked by the caller.',
            'Common edge cases: a one-tuple needs a trailing comma — (5,) is a tuple, (5) is just 5. And tuples can contain mutable items, so "immutable" is shallow: ([1], 2)[0].append(3) works.',
          ),
          objectives: [
            'Choose list vs tuple with professional reasoning',
            'Use tuple unpacking and multiple return',
            'Navigate the (5,) and shallow-immutability edge cases',
          ],
          keyTerms: [
            { term: 'tuple', def: 'Immutable ordered sequence, written with parentheses.' },
            { term: 'Unpacking', def: 'Splitting a sequence into names: x, y = point.' },
            { term: 'Hashable', def: 'Usable as a dict key / set member — requires immutability.' },
          ],
          examples: [
            'RGB colors, screen coordinates, database rows, (key, value) pairs — records whose shape is fixed are tuples in professional code.',
            'HTTP status code + message returned together and unpacked: status, text = check_server().',
          ],
          misconceptions: [
            { wrong: 'Tuples are just annoying lists.', right: 'Immutability is a feature: it documents intent, prevents bugs, and enables use as dict keys. Choosing tuple vs list is a design decision, not a limitation.' },
          ],
          summary: 'Tuples are immutable lists — use them for fixed records, multi-value returns, and anything that must be a dict key. Unpacking (x, y = point) and the trailing comma (5,) are the details to remember.',
        },
        {
          id: 'py-7-3', title: 'Sets: uniqueness and fast membership', type: 'code', minutes: 10,
          content: P(
            'A set is an unordered collection of unique items: {1, 2, 3}. Duplicates added silently vanish — making a set the one-line deduplication tool: unique = list(set(items)). Membership testing (in) is near-instant regardless of size, which is why Module 3 recommended sets for membership-heavy work.',
            'Sets also bring mathematical operations, which read exactly like their math: | union (everything in either), & intersection (in both), - difference (in first, not second), ^ symmetric difference (in exactly one). These four replace nested loops in a huge class of "compare these two groups" problems.',
            'Two empty-set gotchas: {} creates an EMPTY DICT, not a set — use set(). And sets are unordered, so never index them; convert to sorted() when you need order.',
          ),
          code: {
            lang: 'python',
            snippet: `tags_a = {"python", "ai", "web", "data"}
tags_b = {"ai", "data", "cloud"}

print(tags_a | tags_b)   # union: all tags
print(tags_a & tags_b)   # intersection: shared interests
print(tags_a - tags_b)   # difference: only in A
print(tags_a ^ tags_b)   # symmetric difference: non-shared

# Deduplicate in one line
emails = ["a@x.com", "b@x.com", "a@x.com"]
unique_emails = list(set(emails))
print(unique_emails)

# Fast membership
allowed = set(range(1000))
print(742 in allowed)   # instant, even at 1,000,000 items`,
          },
          objectives: [
            'Deduplicate with set() and test membership fast',
            'Apply union, intersection, difference, symmetric difference',
            'Avoid the {} empty-dict trap',
          ],
          keyTerms: [
            { term: 'set', def: 'Unordered collection of unique, hashable items.' },
            { term: 'Union / intersection / difference', def: 'The four mathematical set operations: |, &, -, ^.' },
          ],
          misconceptions: [
            { wrong: 'Sets keep insertion order like lists.', right: 'Sets are unordered (dicts preserve insertion order; sets do not). Iterate a sorted(set) when order matters.' },
          ],
          summary: 'Sets = uniqueness + speed. Dedupe with set(), membership-test instantly, and replace "compare two groups" loops with |, &, -, ^. Remember: {} is a dict; the empty set is set().',
        },
        {
          id: 'py-7-4', title: 'Dictionaries: key-value maps', type: 'code', minutes: 13,
          content: P(
            'A dict maps keys to values: {"name": "Ada", "xp": 750}. Lookup by key is instant (hash table), insertion order is preserved, and keys must be hashable (strings, numbers, tuples — not lists). Dicts model real-world records better than anything: one object, many named fields.',
            'The daily operations: d[key] reads (raises KeyError on missing), d.get(key, default) reads safely (returns the default instead of crashing — the single most important dict method), d[key] = value writes (creating the key if absent), del d[key] removes, key in d tests membership, and .keys() / .values() / .items() iterate views.',
            'Three patterns to internalize: the frequency counter (counts[x] = counts.get(x, 0) + 1 — from Module 6), the dict-as-switch (commands = {"n": next, "q": quit}), and building records in loops (students[row["id"]] = row). When you reach for parallel lists (names[i] with scores[i]), a dict usually models the problem better.',
            'Python 3.7+ preserves insertion order, and the modern way to build dicts from sequences is comprehensions — covered in the next lesson.',
          ),
          code: {
            lang: 'python',
            snippet: `student = {"name": "Aya", "xp": 320, "track": "AI"}

# Safe reads with .get — never crash on missing keys
print(student.get("email", "no email on file"))
# print(student["email"])   # ← would raise KeyError

# Writing creates or updates
student["xp"] = 400
student["country"] = "DZ"     # new key, added at the end

# Iterate items — the everyday loop
for key, value in student.items():
    print(f"{key:>8}: {value}")

# dict-as-switch: data replacing if-chains
def attack(): return "You swing your sword!"
def defend(): return "You raise your shield."
commands = {"a": attack, "d": defend}
choice = "a"
print(commands.get(choice, lambda: "Unknown command")())`,
          },
          objectives: [
            'Model records with dicts and read safely via .get()',
            'Iterate .items() and update/insert keys',
            'Replace if-chains and parallel lists with dict patterns',
          ],
          keyTerms: [
            { term: 'dict', def: 'Key → value mapping with instant lookup by key.' },
            { term: '.get(key, default)', def: 'Safe lookup returning a default instead of raising KeyError.' },
            { term: '.items()', def: 'Iterable of (key, value) pairs — the everyday dict loop.' },
          ],
          misconceptions: [
            { wrong: 'd[key] and d.get(key) are the same.', right: 'd[key] CRASHES on a missing key; d.get(key, default) returns your default. Read with [] only when absence is a bug; use .get for anything external or optional.' },
            { wrong: 'Dicts are sorted by key like in some other languages.', right: 'Dicts preserve INSERTION order. Sorting is explicit: dict(sorted(d.items())) or iterate sorted(d).' },
          ],
          summary: 'Dicts model records: instant key lookup, insertion-ordered, .get() for safety, .items() for loops. Learn the frequency counter, dict-as-switch, and record-building patterns — they are everywhere from here on.',
          exerciseId: 'word-frequency',
        },
        {
          id: 'py-7-5', title: 'Nested structures and comprehensions', type: 'text', minutes: 13,
          content: P(
            'Real data nests: a list of dicts (a table), a dict of lists (grouped data), a dict of dicts (a JSON document). Access drills down left to right: students[0]["scores"][1]. Design tip: keep nesting shallow — two levels is comfortable, three needs justification, four is a redesign.',
            'A comprehension builds a list/dict/set from an iterable in one expression: [x * 2 for x in nums], with optional filtering ([x for x in nums if x > 0]) and transformation. Dict and set comprehensions share the shape: {k: v for ...}, {x for x in ...}. Comprehensions are the Pythonic replacement for simple builder loops — when the loop body is one append, write a comprehension.',
            'But keep them readable: one comprehension = one loop. Nested comprehensions for 2-D grids are fine ([[0] * 5 for _ in range(3)]), but two sequential loops disguised as nesting becomes a puzzle, not code. When a comprehension needs a comment, use a plain loop instead.',
          ),
          objectives: [
            'Drill into nested lists-of-dicts confidently',
            'Write list, dict and set comprehensions with conditions',
            'Judge when a plain loop beats a comprehension',
          ],
          keyTerms: [
            { term: 'Comprehension', def: 'One-expression builder: [f(x) for x in it if cond].' },
            { term: 'List of dicts', def: 'The table shape: rows as dicts inside a list.' },
            { term: 'Nested data', def: 'Structures inside structures; access drills left to right.' },
          ],
          examples: [
            'scores_above_80 = [s["name"] for s in students if s["score"] >= 80] — filter + extract in one line.',
            'word_lengths = {w: len(w) for w in words} — building a lookup dict from a comprehension.',
          ],
          misconceptions: [
            { wrong: 'Comprehensions are always better than loops.', right: 'They are better for ONE simple transformation/filter. Multi-step logic, side effects, or anything needing explanation belongs in a plain loop — readability beats brevity.' },
            { wrong: '[[0]*5]*3 makes a 3×5 grid.', right: 'It makes 3 references to the SAME row — change one, all change. [[0]*5 for _ in range(3)] builds 3 independent rows. (Module 12 revisits why.)' },
          ],
          summary: 'Data nests — tables are lists of dicts. Comprehensions compress simple builder loops into one readable expression; past one loop\'s complexity, switch back to plain loops. Never build 2-D grids by multiplying rows.',
          exerciseId: 'matrix-diagonal',
        },
        {
          id: 'py-7-6', title: 'Choosing the right structure: a decision guide', type: 'text', minutes: 9,
          content: P(
            'Four containers, four questions. Need order AND change? list. Fixed record, multi-return, or must-be-a-key? tuple. Uniqueness or set-math or fast membership? set. Lookup by name/key? dict. When unsure between list and dict, ask: do I look items up by position or by meaning? By meaning → dict.',
            'Complexity intuition worth building now (Module 8\'s DSA course goes deep): list in scans all n items; set/dict in is roughly constant. Sorting is n·log n. Appending to a list is cheap; inserting at the front shifts everything.',
            'The professional reflex: name the access pattern first (dedupe? group? sort? lookup?), then the structure picks itself. Wrong-structure code is the most expensive beginner habit to unlearn, because everything downstream fights it.',
          ),
          objectives: [
            'Pick list/tuple/set/dict from the access pattern in one sentence',
            'Know the core cost differences (in, sort, insert)',
          ],
          keyTerms: [
            { term: 'Access pattern', def: 'How data will be read — by position, by key, by membership…' },
            { term: 'Time complexity', def: 'How cost scales with size: O(1) constant, O(n) linear, O(n log n)…' },
          ],
          misconceptions: [
            { wrong: 'Just use lists for everything — they are general.', right: 'Generality costs: membership is O(n), no key lookup. Choosing by access pattern is free performance and clearer intent.' },
          ],
          summary: 'Order+change → list; fixed/key → tuple; unique/membership → set; named lookup → dict. Name the access pattern, and the structure chooses itself.',
        },
        {
          id: 'py-7-7', title: 'Module 7 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'After running:\n\nd = {"a": 1, "b": 2}\nx = d.get("c")\nprint(x)',
            options: ['KeyError is raised', 'None', '0', '"c"'],
            correct: 1,
            explanation: '.get() with no default returns None on a missing key instead of raising. d["c"] would raise KeyError — that contrast (.get vs []) is the single most tested dict detail.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 8 ═══════════════
    {
      id: 'py-m8', title: 'Functions',
      lessons: [
        {
          id: 'py-8-1', title: 'Defining and calling functions', type: 'code', minutes: 12,
          content: P(
            'A function packages a block of code under a name: define once with def, call many times. definition: def greet(name): followed by an indented body; calling: greet("Ada"). Functions are how programs stay readable past one screen — each function is one idea you can name, test, and reuse.',
            'The two pillars: parameters (the names a function receives) and return values (the result it hands back). return exits the function immediately, carrying a value; reaching the end without a return hands back None. print and return are different jobs — printing shows a human; returning feeds the program. Mixing them up breaks testability: functions that compute-and-return can be checked by assertions, print-only functions cannot.',
            'Arguments are the concrete values passed at call time. Python matches them positionally: def add(a, b) called as add(2, 3) binds a=2, b=3. A function should do ONE thing; if its name contains "and", consider splitting it.',
          ),
          code: {
            lang: 'python',
            snippet: `# Define once…
def greet(name):
    return f"Hello, {name}!"

def area_of_circle(radius):
    pi = 3.14159
    return pi * radius ** 2

# …call many times
print(greet("Ada"))
print(greet("Therena"))

r = 5
a = area_of_circle(r)     # capture the RETURNED value
print(f"A circle of radius {r} has area {a:.2f}")

# No return → None
def show_warning():
    print("Careful!")

result = show_warning()
print(result)             # None`,
          },
          objectives: [
            'Define functions with parameters and return values',
            'Distinguish returning (for the program) from printing (for humans)',
            'Predict None from functions without return',
          ],
          keyTerms: [
            { term: 'def / return', def: 'Define a function / exit it carrying a value.' },
            { term: 'Parameter vs argument', def: 'The name in the definition vs the value passed at the call.' },
            { term: 'None return', def: 'What a function implicitly returns when it has no return statement.' },
          ],
          misconceptions: [
            { wrong: 'A function must print its result to be useful.', right: 'Returning is the useful part — the caller decides what to do with the value (print it, store it, test it, feed another function). print is a side effect for humans only.' },
          ],
          summary: 'def to define, parameters in, return out. Returning beats printing: returned values compose, print disappears into the console. A function with no return gives None.',
          exerciseId: 'max-of-three',
        },
        {
          id: 'py-8-2', title: 'Arguments: defaults, keywords, and *args', type: 'text', minutes: 12,
          content: P(
            'Python offers four ways to pass arguments, each with a job. Default values: def greet(name, punctuation="!") — callers may omit punctuation; defaults make functions flexible without breaking existing calls. Put parameters WITH defaults after those without — Python enforces this order at definition time.',
            'Keyword arguments name values at the call site: greet(name="Ada", punctuation="?"). They self-document (the call reads like a sentence), allow any order, and let callers set one of several defaults. Combine freely: positional first, then keywords.',
            '*args collects extra positional arguments into a tuple (def total(*nums)), and **kwargs collects extra keyword arguments into a dict — the machinery behind flexible APIs like print(*values). You will write *args occasionally and **kwargs rarely as a beginner, but you must READ them everywhere.',
            'One sharp edge: default values are evaluated ONCE at definition, not per call. A mutable default like def add_item(item, bag=[]) shares ONE list across every call — items accumulate between calls. The fix everyone copies: def add_item(item, bag=None): if bag is None: bag = [] — the None-sentinel pattern.',
          ),
          objectives: [
            'Use defaults and keyword arguments appropriately',
            'Read *args / **kwargs signatures',
            'Explain and fix the mutable-default-argument bug',
          ],
          keyTerms: [
            { term: 'Default argument', def: 'A parameter value used when the caller omits it.' },
            { term: 'Keyword argument', def: 'A call-site name=value pair.' },
            { term: '*args / **kwargs', def: 'Catch-alls for extra positional (tuple) and keyword (dict) arguments.' },
            { term: 'Mutable default', def: 'The shared-object bug from defaults evaluated once at def time.' },
          ],
          misconceptions: [
            { wrong: 'def f(items=[]) gives each call a fresh list.', right: 'Defaults evaluate once — the SAME list persists across calls. Use bag=None plus a None-check. This is the most famous Python gotcha; you now know more than most tutorials teach.' },
          ],
          summary: 'Defaults add flexibility, keywords add clarity, *args/**kwargs add flexibility. Never default to a mutable — use the None-sentinel pattern.',
        },
        {
          id: 'py-8-3', title: 'Scope: where names live', type: 'code', minutes: 11,
          content: P(
            'Scope answers "where is this name visible?". Local names (assigned inside a function) exist only during that call — parameters and body variables vanish on return. Global names (assigned at file top level) are visible inside functions for READING, but assigning inside a function creates a fresh local that SHADOWS the global — the famous UnboundLocalError: count += 1 inside a function where count is global.',
            'The rule: reading looks outward through enclosing scopes; writing always creates a local unless you declare global (or nonlocal for enclosing functions). global count at the top of a function makes assignments hit the module-level name. It works, but it is a code smell — passing values in and returning results scales better than shared globals.',
            'Professional stance: functions communicate through parameters and return values; globals hold true constants (TAX_RATE) only. If a function needs to change something, return the new value and let the caller reassign — single source of truth stays at the caller.',
          ),
          code: {
            lang: 'python',
            snippet: `TAX_RATE = 0.08   # global constant — fine to read anywhere

def price_with_tax(price):
    return price * (1 + TAX_RATE)   # reads the global constant

print(price_with_tax(100))

# The UnboundLocalError trap
count = 0
def bump_broken():
    count += 1       # ERROR: assignment makes count local, but it is read before being set

def bump_fixed():
    global count     # explicit: assignments hit the module-level name
    count += 1

bump_fixed(); bump_fixed()
print(count)         # 2

# The cleaner professional pattern: return the new value
def bump(count):
    return count + 1

count = bump(bump(count))   # caller keeps ownership
print(count)`,
          },
          objectives: [
            'Trace which scope each name belongs to',
            'Explain UnboundLocalError and the global statement',
            'Prefer parameter-in / return-out over mutable globals',
          ],
          keyTerms: [
            { term: 'Scope', def: 'The region where a name is visible: local → enclosing → global → builtin.' },
            { term: 'Shadowing', def: 'A local assignment hiding an outer name of the same name.' },
            { term: 'global / nonlocal', def: 'Declarations redirecting assignment to an outer scope.' },
          ],
          misconceptions: [
            { wrong: 'Functions cannot see global variables.', right: 'They read globals fine — assignment is what creates a local shadow. The trap is read-then-assign in the same function body.' },
          ],
          summary: 'Reading scopes outward, writing stays local. global fixes the shadowing error but returning values is cleaner. Globals: constants only, read-only.',
        },
        {
          id: 'py-8-4', title: 'Lambda functions and built-ins', type: 'text', minutes: 10,
          content: P(
            'A lambda is an anonymous one-expression function: lambda x: x * 2. It exists for quick, throwaway functions passed as arguments — especially as sort keys: students.sort(key=lambda s: s["score"]). Anything longer than one expression deserves a real def (which is also faster to read and can carry a name and docstring).',
            'Python\'s built-in function library rewards memorization — these ~15 cover enormous ground: len, sorted, min, max, sum, any, all, enumerate, zip, map, filter, range, isinstance, abs, round. Highlights: enumerate(items) yields (index, item) pairs — the Pythonic replacement for range(len(items)); zip(a, b) pairs sequences into tuples; any/all short-circuit over iterables of booleans; sorted takes key and reverse.',
            'Know when built-ins beat loops: any(x > 100 for x in scores) reads better than a flag-plus-loop, and min(scores, key=len) finds the shortest string directly. Learning the built-ins is the fastest code-quality upgrade available — it deletes lines.',
          ),
          objectives: [
            'Use lambda for sort keys and simple key functions',
            'Deploy enumerate, zip, any, all, min/max with keys',
            'Choose built-in composition over manual loops',
          ],
          keyTerms: [
            { term: 'lambda', def: 'Anonymous one-expression function.' },
            { term: 'enumerate', def: '(index, item) pairs — the Pythonic indexed loop.' },
            { term: 'zip', def: 'Pairs elements from multiple sequences into tuples.' },
            { term: 'key function', def: 'A function telling sorted/min/max what to compare by.' },
          ],
          misconceptions: [
            { wrong: 'for i in range(len(items)): is the standard indexed loop.', right: 'for i, item in enumerate(items): — you get both index and item without fragile len()-based indexing.' },
            { wrong: 'Lambdas make code advanced.', right: 'They make small throwaway functions. For anything reusable, def with a name is more readable — senior codebases mostly use lambdas as sort keys.' },
          ],
          summary: 'lambda for one-expression throwaways (sort keys). enumerate/zip/any/all and key= functions delete loop boilerplate daily. Memorize the built-ins — they are free code quality.',
          homework: 'Given a list of dicts students with keys name and score: sort by score descending, print the top student with an f-string, and check with any() whether any student scored below 50.',
        },
        {
          id: 'py-8-5', title: 'Recursion: functions that call themselves', type: 'text', minutes: 12,
          content: P(
            'A recursive function solves a problem by solving a smaller version of itself. Every recursion needs two parts: a BASE CASE (the smallest problem, answered directly — no more self-calls) and a RECURSIVE CASE (shrink the problem, call self, combine). Factorial is the canonical map: fact(5) = 5 × fact(4), down to fact(0) = 1, which is the base case.',
            'Two failure modes: no base case → infinite recursion → RecursionError; and not shrinking → same. Every recursive function you write, first write the base case. Trace by hand on a tiny input (n = 3) before running — recursion bugs are easiest caught on paper.',
            'Where recursion shines: problems with self-similar structure — trees, nested folders, JSON documents, divide-and-conquer (sorts, binary search). Where it does not: plain counting and summing — a loop is simpler and memory-cheaper. Python\'s default recursion limit (~1000) also rules out deep recursion in production; algorithms on big data use loops or explicit stacks.',
            'Comparing a recursive and a loop version of the same function is the best way to feel the trade-offs — try it in the Lab with the code tracer to watch the call stack grow.',
          ),
          objectives: [
            'Write recursion with explicit base and recursive cases',
            'Trace recursive calls on paper',
            'Choose recursion vs iteration appropriately',
          ],
          keyTerms: [
            { term: 'Base case', def: 'The smallest input answered directly, stopping the recursion.' },
            { term: 'Recursive case', def: 'Shrink the problem and call self with the smaller input.' },
            { term: 'Call stack', def: 'The memory of in-progress function calls; recursion deepens it.' },
          ],
          misconceptions: [
            { wrong: 'Recursion is always elegant and preferable.', right: 'Recursion fits self-similar structures (trees, nesting). For linear problems it costs stack memory and risks RecursionError. Match the tool to the shape of the data.' },
            { wrong: 'The base case runs first.', right: 'The recursive case runs first, drilling down until the base case answers; then results combine on the way back up. Trace fact(3) by hand to see it.' },
          ],
          summary: 'Base case + shrink + combine. Trace on paper first. Recursion for self-similar data (trees, nesting); loops for linear work. Python caps recursion depth, so deep production recursion is rare.',
          exerciseId: 'fib-memo',
        },
        {
          id: 'py-8-6', title: 'Docstrings and clean function design', type: 'text', minutes: 9,
          content: P(
            'A docstring is the triple-quoted string right after def — it documents what the function does, its parameters, and what it returns: """Return the area of a circle given its radius.""". Unlike comments, docstrings are programmatically accessible (help(area_of_circle), tooling, tests) — they are the contract between function and caller.',
            'Good function design in six rules: one job per function; names that are verbs (calculate_tax, not tax2); pure when possible (same input → same output, no hidden side effects); short (a screenful, usually); explicit returns; early exits (guard clauses) to avoid stair-case nesting. You have now met every one in context.',
            'Pure functions are the gold standard because they are testable and composable: assert area_of_circle(1) ≈ 3.14159 works forever, while functions that mutate hidden state resist testing. Side effects (printing, files, network, globals) are sometimes necessary — isolate them in clearly-named functions so the rest of your code stays pure.',
          ),
          objectives: [
            'Write docstrings that document contract, not mechanics',
            'Apply the six design rules to refactor a messy function',
            'Distinguish pure functions from side-effecting ones',
          ],
          keyTerms: [
            { term: 'Docstring', def: 'First string literal in a function — its documentation contract.' },
            { term: 'Pure function', def: 'Output depends only on inputs; no side effects.' },
            { term: 'Side effect', def: 'Anything beyond returning a value: printing, files, mutation, network.' },
          ],
          examples: [
            'def discount(price, rate):\n    """Return price after applying discount rate (0–1).\n\n    Raises ValueError if rate is outside [0, 1].\n    """\n    if not 0 <= rate <= 1:\n        raise ValueError("rate must be between 0 and 1")\n    return price * (1 - rate)',
          ],
          summary: 'Docstring = the function\'s contract. Design rules: one job, verb names, pure when possible, short, explicit returns, guard clauses. Side effects are fine when isolated and named.',
        },
        {
          id: 'py-8-7', title: 'Module 8 checkpoint', type: 'quiz', minutes: 7,
          quiz: {
            question: 'def add(item, bag=[]):\n    bag.append(item)\n    return bag\n\nprint(add("a"))\nprint(add("b"))',
            options: [
              '["a"] then ["b"]',
              '["a"] then ["a", "b"]',
              'Error: mutable default not allowed',
              '["a", "b"] twice',
            ],
            correct: 1,
            explanation: 'The default list is created ONCE at def time and shared by every call. The first call returns ["a"]; the second appends to the SAME list, returning ["a", "b"]. Fix: bag=None sentinel + if bag is None: bag = [].',
          },
        },
      ],
    },

    // ═══════════════ MODULE 9 ═══════════════
    {
      id: 'py-m9', title: 'Modules and Packages',
      lessons: [
        {
          id: 'py-9-1', title: 'Import: using code written by others', type: 'code', minutes: 11,
          content: P(
            'A module is any .py file; a package is a folder of modules. import loads and runs it once, giving you access to its names. The four import forms and their use: import math (namespace prefix: math.sqrt), from math import sqrt (direct name), from math import sqrt as root (rename — also for conflicts), and import math as m (short prefix).',
            'Namespace hygiene: import module and use the prefix — readers see where sqrt comes from. The from-import pulls names into YOUR namespace, which can silently shadow your own variables — acceptable for a few well-known names (from datetime import date), noisy for many. A famous footgun: from math import * dumps everything into your namespace, unreadable and collision-prone — banned in professional code.',
            'The standard library is the free toolbox that ships with Python: math, random, datetime, statistics, os, sys, json, csv, re, itertools, functools, collections… This module tours the essentials; Module 10 uses its file tools; Module 14 builds on pandas (a third-party package).',
          ),
          code: {
            lang: 'python',
            snippet: `import math
print(math.pi, math.sqrt(16), math.factorial(5))

from random import randint, choice
print(randint(1, 6))                 # dice roll
print(choice(["heads", "tails"]))

from datetime import date
today = date.today()
print(today, today.year)

import statistics as stats
data = [88, 92, 79, 95, 88]
print(stats.mean(data), stats.median(data), stats.stdev(data))

import os
print(os.getcwd())       # current working directory`,
          },
          objectives: [
            'Choose the right import form for each situation',
            'Avoid the import * footgun',
            'Name the everyday standard-library modules',
          ],
          keyTerms: [
            { term: 'Module', def: 'A .py file whose names you import and reuse.' },
            { term: 'Package', def: 'A directory of modules (plus __init__.py conventionally).' },
            { term: 'Namespace', def: 'The mapping of names to objects — imports merge namespaces.' },
          ],
          misconceptions: [
            { wrong: 'from module import * is convenient and fine.', right: 'It floods your namespace invisibly — name collisions become silent, debugging nightmares. It is the one import style linters forbid.' },
          ],
          summary: 'import math (prefix, cleanest), from math import sqrt (a few names), never import *. The standard library — math, random, datetime, statistics, os, json — is free power you now own.',
        },
        {
          id: 'py-9-2', title: 'Standard library tour: math, random, datetime', type: 'text', minutes: 10,
          content: P(
            'math: the calculator — sqrt, ceil, floor, factorial, pi, e, trig. random: simulate chance — randint(a, b) inclusive both ends, choice from a sequence, shuffle in place, random() floats in [0, 1). datetime: dates and times — date.today(), timedelta arithmetic (today + timedelta(days=7)), strftime formatting ("%Y-%m-%d").',
            'Two subtleties worth knowing early. First, random is actually PSEUDO-random: same seed → same sequence (random.seed(42) makes runs reproducible — essential for tests and homework grading; AI courses use this constantly). Second, datetime.now() and date arithmetic avoid the classic "February has 28 days" bugs of hand-rolled date math — never compute dates manually.',
            'statistics covers mean/median/mode/stdev/pstdev — enough for homework-level analysis before pandas arrives in Module 14. collections adds pro tools: Counter (frequency dict on autopilot — counts = Counter(words)), defaultdict (auto-creating dict values), namedtuple (lightweight record).',
          ),
          objectives: [
            'Simulate randomness with seed control',
            'Do date arithmetic safely with timedelta',
            'Replace hand-rolled frequency code with Counter',
          ],
          keyTerms: [
            { term: 'PRNG / seed', def: 'Pseudo-random generator — seed makes sequences reproducible.' },
            { term: 'timedelta', def: 'A duration you add to/subtract from dates.' },
            { term: 'Counter', def: 'collections.Counter — a frequency-counting dict with extras.' },
          ],
          examples: [
            'Counter("mississippi") → Counter({\'i\': 4, \'s\': 4, \'m\': 1, \'p\': 2}) in one line — the whole Module 6 frequency pattern, automated.',
          ],
          summary: 'math/random/datetime/statistics cover daily needs; seed() for reproducibility, timedelta for safe date math, Counter for frequencies. These four modules replace pages of hand-written code.',
        },
        {
          id: 'py-9-3', title: 'Creating your own modules', type: 'code', minutes: 10,
          content: P(
            'Your own code becomes a module the moment another file imports it. Create helpers.py with functions at top level; main.py does from helpers import add_tax. That is literally all there is to it — the import system finds helpers.py in the same directory and executes it once.',
            'The __name__ trick is the one piece of ritual: every module has a __name__, which is the module\'s name when imported but the string "__main__" when run directly. So the standard idiom if __name__ == "__main__": main() means "only run this block when executed as a script, not when imported". Without it, imports would execute your demo code and prints at import time — a classic surprise.',
            'Organize growing projects: one module per concept (pricing.py, reports.py, validators.py), import across them, and keep a thin main.py that wires everything together. Package = a folder with modules; add __init__.py to mark it importable as a unit.',
          ),
          code: {
            lang: 'python',
            snippet: `# helpers.py  (imagine this is its own file)
def add_tax(price, rate=0.08):
    return round(price * (1 + rate), 2)

def is_valid_email(s):
    return "@" in s and "." in s.split("@")[-1]

# main.py  (imagine this is another file)
# from helpers import add_tax, is_valid_email

if __name__ == "__main__":
    # demo / test code runs ONLY when this file is executed directly
    print(add_tax(100))
    print(is_valid_email("ada@example.com"), is_valid_email("nope"))`,
          },
          objectives: [
            'Split code across modules and import your own functions',
            'Explain __name__ == "__main__" and use it to protect demo code',
            'Organize a small project by concept',
          ],
          keyTerms: [
            { term: '__name__', def: 'Module name when imported; "__main__" when run directly.' },
            { term: '__init__.py', def: 'Marks a directory as a package for imports.' },
          ],
          misconceptions: [
            { wrong: 'Small projects should be one giant file.', right: 'Even 200 lines benefit from splitting: pricing logic vs. validation vs. output. Small modules are easier to read, test, and reuse — and import is free.' },
          ],
          summary: 'Any .py is a module; import it by name from sibling files. Guard demo code with if __name__ == "__main__":. Grow projects one concept per file.',
        },
        {
          id: 'py-9-4', title: 'pip and installing third-party packages', type: 'text', minutes: 9,
          content: P(
            'pip installs packages from PyPI — Python\'s package index of ~500,000 libraries: pip install requests, pip install pandas. Installed packages land in your environment\'s site-packages and import exactly like the standard library. Verify with pip list, pin versions in requirements.txt (pip freeze > requirements.txt), and recreate environments with pip install -r requirements.txt.',
            'The ecosystem map you will actually use: requests (HTTP calls), pandas/numpy (data — Module 14), matplotlib (charts), flask/fastapi (web APIs), pytest (testing), python-dotenv (config). Notice none of these ship with Python — installing third-party packages is a daily professional act.',
            'Two safety habits: install into a virtual environment (Module 1 — never pollute the global Python), and never run pip install of a package name you have not verified — typosquatting (a malicious package named like a popular one) is a real attack. Copy package names from official docs.',
          ),
          objectives: [
            'Install, list and pin packages with pip',
            'Recreate an environment from requirements.txt',
            'Follow safe-install habits (venv + verified names)',
          ],
          keyTerms: [
            { term: 'PyPI', def: 'The Python Package Index — the npm/crates equivalent.' },
            { term: 'requirements.txt', def: 'The pinned dependency list recreating an environment.' },
            { term: 'site-packages', def: 'Where installed third-party packages live.' },
          ],
          misconceptions: [
            { wrong: 'Installing packages is risky/advanced — avoid it.', right: 'It is the everyday workflow — professionals install dozens of packages a month. The risks are managed by venvs and name verification, not by avoidance.' },
          ],
          summary: 'pip install from PyPI into a venv; pin with requirements.txt; verify names against official docs. Third-party packages are how Python pays its "batteries included" promise forward.',
        },
        {
          id: 'py-9-5', title: 'Virtual environments and project structure', type: 'text', minutes: 8,
          content: P(
            'The professional project skeleton, worth memorizing: myproject/ contains .venv/ (your isolated environment — add to .gitignore), requirements.txt (pinned deps), README.md (what/how/why), src/ or package modules, tests/ (pytest), and .gitignore. Each project gets its own venv so dependencies never fight.',
            'The daily loop: python -m venv .venv → activate (Windows: .venv\\Scripts\\activate; macOS/Linux: source .venv/bin/activate) → pip install -r requirements.txt → work. The shell prompt shows (.venv) when active — that is your confirmation the isolation is on.',
            'When environments go wrong (and they will): deactivate and recreate. Venvs are disposable by design — five minutes to rebuild, no reason to nurse a broken one.',
          ),
          objectives: [
            'Lay out a professional project skeleton',
            'Create, activate and recreate virtual environments',
          ],
          keyTerms: [
            { term: '.gitignore', def: 'Lists files git must not track (venv, caches, secrets).' },
            { term: 'Activation', def: 'Switching the shell to a venv\'s Python and packages.' },
          ],
          summary: 'One venv per project, activated per shell, rebuilt when broken. Skeleton: .venv, requirements.txt, README, modules, tests. This is the exact layout you will meet in any professional Python repo.',
        },
        {
          id: 'py-9-6', title: 'Module 9 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'Why is `if __name__ == "__main__":` used in a module?',
            options: [
              'It makes the module run faster when imported',
              'It runs that block only when the file is executed directly, not when imported',
              'It marks the main function for the interpreter',
              'It is required for pip to install the module',
            ],
            correct: 1,
            explanation: 'On direct execution __name__ is "__main__"; on import it is the module\'s filename. The idiom keeps demo/test code from firing at import time — without it, importing a module would run its prints and side effects.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 10 ═══════════════
    {
      id: 'py-m10', title: 'File Handling',
      lessons: [
        {
          id: 'py-10-1', title: 'Reading and writing files', type: 'code', minutes: 12,
          content: P(
            'Files persist data beyond a program\'s run — the bridge between memory and disk. The core trio: open(path, mode) returns a file object; modes are "r" read (default), "w" write (DESTROYS existing content), "a" append (adds to the end); then read()/readline()/readlines()/write(), and close(). Forgetting close() leaks the file handle — which is why professionals never call open without the with statement.',
            'The with statement is context management (Module 13 formalizes it): with open("data.txt") as f: binds f and GUARANTEES the file closes when the block exits — even if an error occurs. This pattern is not optional style; it is the correct way to open files, full stop.',
            'Writing text: open("out.txt", "w") as f: f.write("hello\\n"). Appending logs: mode "a" never truncates. Reading everything: content = f.read(); line by line: for line in f: (memory-efficient, the standard way to process big files — iterating a file object yields lines one at a time).',
          ),
          code: {
            lang: 'python',
            snippet: `# WRITING — "w" creates or overwrites; "a" appends
with open("notes.txt", "w") as f:
    f.write("First line\\n")
    f.write("Second line\\n")

with open("notes.txt", "a") as f:
    f.write("Appended later\\n")

# READING — the with-pattern everywhere
with open("notes.txt") as f:          # mode "r" is the default
    content = f.read()
print(content)

# Line-by-line iteration — scales to huge files
with open("notes.txt") as f:
    for i, line in enumerate(f, start=1):
        print(f"{i}: {line.strip()}")`,
          },
          objectives: [
            'Open files with the correct mode (r/w/a)',
            'Always use with for automatic closing',
            'Choose read(), iteration, or readlines() per file size',
          ],
          keyTerms: [
            { term: 'File mode', def: 'r read, w overwrite-write, a append; add b for binary.' },
            { term: 'with statement', def: 'Context manager guaranteeing cleanup (close) on exit.' },
            { term: 'File handle', def: 'The operating-system resource open() returns — must be closed.' },
          ],
          misconceptions: [
            { wrong: 'f.close() at the end is good enough.', right: 'An exception before your close() leaks the handle. with closes on ALL exits — including errors and returns. Unclosed files also risk unflushed (lost) writes.' },
            { wrong: 'Mode "w" adds to an existing file.', right: '"w" TRUNCATES immediately on open. If you meant to add, that data is gone — use "a", or copy first.' },
          ],
          summary: 'open + with + mode. "w" destroys, "a" appends, "r" reads. Iterate files line-by-line for big data. with is non-negotiable — it closes on error too.',
          exerciseId: 'word-frequency',
        },
        {
          id: 'py-10-2', title: 'File paths and the os module', type: 'text', minutes: 9,
          content: P(
            'Paths are strings with structure — and structure done wrong is the source of endless bugs. The golden rule: never build paths with string concatenation ("folder/" + name). Use os.path.join (cross-platform separator) or the modern pathlib: Path("data") / "scores.csv". pathlib treats paths as objects with methods — read_text(), exists(), mkdir(), glob() — and reads more cleanly than os everywhere.',
            'The os essentials: os.getcwd() current directory, os.listdir(dir) files in a folder, os.path.exists(path), os.path.getsize(path), os.makedirs(dir, exist_ok=True) create nested folders, os.remove(path), os.rename(old, new). Check BEFORE acting: scripts that assume files exist crash on first run in a new environment.',
            'Working-directory awareness matters: relative paths ("data.txt") resolve against where the program was LAUNCHED, not where the script lives. When scripts "can\'t find" a file that clearly exists, print os.getcwd() first — nine times out of ten the mismatch is there.',
          ),
          objectives: [
            'Build paths with pathlib/os.path.join, never +',
            'Check existence and create folders programmatically',
            'Debug working-directory mismatches',
          ],
          keyTerms: [
            { term: 'pathlib.Path', def: 'Object-oriented path: / to join, methods to inspect and create.' },
            { term: 'Working directory', def: 'The folder relative paths resolve against — the launch folder.' },
            { term: 'Existence check', def: 'path.exists() / os.path.exists() before opening.' },
          ],
          misconceptions: [
            { wrong: 'Paths with / work everywhere, so just use them.', right: 'Windows uses backslashes; hard-coded / breaks cross-platform code. pathlib joins with the right separator automatically and converts for you.' },
          ],
          summary: 'pathlib.Path everywhere: join with /, check .exists(), mkdir() with exist_ok. Relative paths follow the launch directory — os.getcwd() is your first debugging step when files "vanish".',
        },
        {
          id: 'py-10-3', title: 'CSV files: the world\'s data format', type: 'code', minutes: 12,
          content: P(
            'CSV (comma-separated values) is the universal data-exchange format — every spreadsheet, database export and Kaggle dataset speaks it. Python ships csv for exactly this: csv.reader for rows as lists, csv.DictReader for rows as dicts (header row becomes keys — usually what you want).',
            'The workflow: open with newline="" (a csv quirk that prevents blank-row corruption), wrap in reader/DictReader, loop rows, convert numeric columns from strings. Remember: EVERYTHING from CSV is text — scores are "88" not 88 until you int() them.',
            'Writing: csv.writer + writerow for rows, writerows for many; DictWriter with fieldnames for dict-shaped data. The same newline="" rule applies. With these ~6 calls you can round-trip any table.',
          ),
          code: {
            lang: 'python',
            snippet: `import csv

# Reading rows as dicts — headers become keys
with open("students.csv", newline="") as f:
    reader = csv.DictReader(f)
    for row in reader:
        name = row["name"]
        score = int(row["score"])      # CSV gives you TEXT — convert!
        print(f"{name}: {score}")

# Writing a table
data = [("Ada", 95), ("Aya", 88), ("Therena", 92)]
with open("results.csv", "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["name", "score"])
    writer.writerows(data)

# Aggregation over CSV — the everyday analytics job
with open("students.csv", newline="") as f:
    rows = list(csv.DictReader(f))
avg = sum(int(r["score"]) for r in rows) / len(rows)
print(f"Class average: {avg:.1f}")`,
          },
          objectives: [
            'Read CSV as dict rows with DictReader',
            'Convert text columns to numbers on ingest',
            'Write CSV files with writer/writerows',
          ],
          keyTerms: [
            { term: 'CSV', def: 'Comma-separated values — rows of text fields, headers optional.' },
            { term: 'DictReader', def: 'CSV reader yielding rows as dicts keyed by the header.' },
            { term: 'newline=""', def: 'Required open() arg for csv to avoid blank-row corruption.' },
          ],
          misconceptions: [
            { wrong: 'CSV data comes typed like a spreadsheet.', right: 'CSV is pure text. Every number arrives as a string; forgetting int()/float() causes "88" + "92" = "8892" style disasters (Module 2 strikes again).' },
          ],
          summary: 'csv.DictReader + int()/float() conversions is 90% of CSV work; newline="" on every open; csv.writer to export. Universal format, six calls total.',
          exerciseId: 'csv-avg',
        },
        {
          id: 'py-10-4', title: 'JSON: data for the modern web', type: 'text', minutes: 10,
          content: P(
            'JSON is the web\'s native data language — every API returns it, every config file uses it. It looks like Python: {"name": "Ada", "scores": [95, 88]}, with only cosmetic differences (true/false/null vs True/False/None, double quotes only). Python maps it to native types automatically: object→dict, array→list, string→str, number→int/float, true/false/null→True/False/None.',
            'json.loads(string) parses text into Python objects; json.dumps(obj) serializes back (add indent=2 for readable files, ensure_ascii=False for non-English text). For files: json.load(f) and json.dump(obj, f, indent=2).',
            'The friction points: trailing commas are illegal in JSON (a Python habit that breaks parsing), single quotes illegal, and datetime objects cannot serialize — convert to strings first. And since JSON comes from OUTSIDE your program (APIs, users), wrap parsing in try/except (Module 11) — bad JSON is a fact of life, not an exception to plan around.',
          ),
          objectives: [
            'Convert between JSON text and Python objects',
            'Serialize with dumps/dump and control formatting',
            'Know JSON\'s strictness rules and guard parsing',
          ],
          keyTerms: [
            { term: 'JSON', def: 'JavaScript Object Notation — the web\'s text data format.' },
            { term: 'loads/dumps', def: 'Parse/serialize between JSON strings and Python objects.' },
            { term: 'Serialization', def: 'Converting live objects to a transmittable/storable form.' },
          ],
          misconceptions: [
            { wrong: 'JSON is Python dict syntax with another name.', right: 'Close cousins, different rules: no trailing commas, no single quotes, true/false/null keywords. Python\'s json module enforces the strict side — forgiving it is not.' },
          ],
          summary: 'json.loads/dumps bridge Python objects and JSON text; load/dump handle files. Strict syntax (no trailing commas, no datetimes) and external untrustworthy data → always parse inside try/except.',
        },
        {
          id: 'py-10-5', title: 'Context managers and safe resource handling', type: 'text', minutes: 9,
          content: P(
            'A context manager is the mechanism behind with: an object that knows how to set itself up and CLEAN ITSELF UP, no matter how the block exits. open() returns one (setup: open the file; cleanup: close it). The guarantee matters because real code exits blocks via errors and returns, not just the last line — cleanup-on-all-paths is exactly what manual close() cannot promise.',
            'You can see the protocol directly: an object with __enter__ (runs at with) and __exit__ (runs at block end, receiving any exception). Writing your own takes ten lines and makes any resource (network connections, locks, temporary files) safe.',
            'When you meet locks in threading, database connections, or matplotlib figures, the with statement is the same idea: acquire on entry, release on exit. Recognizing that single pattern in unfamiliar code is a superpower — it tells you instantly where setup and cleanup happen.',
          ),
          objectives: [
            'Explain the setup/cleanup guarantee of with',
            'Recognize __enter__/__exit__ as the underlying protocol',
          ],
          keyTerms: [
            { term: 'Context manager', def: 'An object with __enter__/__exit__ used by with for guaranteed cleanup.' },
            { term: 'Resource leak', def: 'Failing to release a handle/connection — degrades programs over time.' },
          ],
          misconceptions: [
            { wrong: 'with is just about files.', right: 'with is about ANY acquire/release resource: files, locks, connections, sessions. The pattern generalizes — Module 13 builds your own with @contextmanager.' },
          ],
          summary: 'Context managers guarantee cleanup on every exit path — the reason with is mandatory for files and ideal for any resource you acquire. __enter__/__exit__ is the whole magic.',
        },
        {
          id: 'py-10-6', title: 'Module 10 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'What is a key difference between file modes "w" and "a"?',
            options: [
              '"w" writes at the end; "a" writes at the beginning',
              '"w" truncates the file on open; "a" keeps existing content and appends',
              '"a" creates the file; "w" requires it to exist',
              'No difference — both overwrite',
            ],
            correct: 1,
            explanation: 'Opening with "w" DESTROYS existing content immediately, even if you never write. "a" (append) preserves content and adds at the end; both create the file if missing. Choosing wrongly has deleted many a homework file.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 11 ═══════════════
    {
      id: 'py-m11', title: 'Error Handling and Debugging',
      lessons: [
        {
          id: 'py-11-1', title: 'The three kinds of errors', type: 'text', minutes: 10,
          content: P(
            'Every program failure is one of three kinds. Syntax errors: the code is not valid Python — detected before execution (missing colon, unbalanced quote). Python points at the offending line; the true error is USUALLY there or the line above. Runtime errors (exceptions): valid syntax, but an impossible operation during execution — dividing by zero, int("abc"), opening a missing file. Logical errors: the program RUNS fine and produces WRONG answers — the hardest kind, because nothing points at it.',
            'Skill per kind: syntax → read the caret line and the line above; runtime → read the LAST line of the traceback (the exception type + message), then trace upward to your code; logical → debug deliberately: print intermediate values, run the code tracer, or test a tiny case where you know the right answer.',
            'A debugging attitude worth adopting: the error message is not an insult, it is the computer handing you the clue. Professional programmers read tracebacks calmly and literally — the answer is nearly always in the last line.',
          ),
          objectives: [
            'Classify any failure as syntax, runtime, or logical',
            'Read a traceback from the bottom up',
            'Choose the right debugging move per error kind',
          ],
          keyTerms: [
            { term: 'Syntax error', def: 'Invalid Python — caught at parse time, program never runs.' },
            { term: 'Exception', def: 'A runtime failure that interrupts normal flow.' },
            { term: 'Traceback', def: 'The call-history report Python prints when an exception escapes.' },
            { term: 'Logical error', def: 'Runs without complaint, produces wrong results.' },
          ],
          misconceptions: [
            { wrong: 'A logical error will eventually crash and show me where it is.', right: 'Logical errors never announce themselves — they ship to production. Only deliberate testing (known answers, assertions) catches them. Hence the homework: always test a case whose answer you know.' },
          ],
          summary: 'Syntax (won\'t start), runtime (crashes mid-run — read the traceback\'s last line), logical (wrong answers, runs fine). Each has its own debugging move; the message is a clue, not an insult.',
        },
        {
          id: 'py-11-2', title: 'Exceptions and try/except/finally', type: 'code', minutes: 12,
          content: P(
            'When an impossible operation occurs, Python RAISES an exception. Unhandled, it propagates up and crashes the program. try/except handles it: run the risky code in try; if a listed exception occurs, jump to except instead of crashing. The full shape: try → except (specific types, error as e) → else (runs only if NO exception) → finally (always runs — cleanup).',
            'The professional rules: catch SPECIFIC exceptions (except ValueError), never bare except (which hides bugs and interrupts like KeyboardInterrupt); keep the try block small (only the lines that can fail); and in except, do something meaningful — log, retry, default — not pass.',
            'Multiple handlers go most-specific first: except ValueError before except Exception. The except Exception bucket is the "anything else" safety net, not the default. And else keeps happy-path code visually out of the danger zone.',
          ),
          code: {
            lang: 'python',
            snippet: `# The classic: user input that might not be a number
raw = input("Enter a number: ")     # imagine user typed "abc"
try:
    n = int(raw)
except ValueError:
    print(f"'{raw}' is not a number — using 0")
    n = 0
else:
    print(f"Doubled: {n * 2}")
finally:
    print("(always runs)")

# Multiple specific handlers, most-specific first
def load_score(path):
    try:
        with open(path) as f:
            return int(f.read().strip())
    except FileNotFoundError:
        print("No saved score yet — starting at 0")
        return 0
    except ValueError:
        print("Save file corrupted — starting at 0")
        return 0

print(load_score("save.txt"))`,
          },
          objectives: [
            'Handle exceptions with specific try/except/else/finally',
            'Order handlers most-specific first',
            'Keep try blocks small and never use bare except',
          ],
          keyTerms: [
            { term: 'raise', def: 'Signal an exception — Python\'s way of reporting failure.' },
            { term: 'except clause', def: 'Catches listed exception types, replacing the crash.' },
            { term: 'finally', def: 'Block that ALWAYS runs — for cleanup regardless of errors.' },
          ],
          misconceptions: [
            { wrong: 'Wrap the whole program in one big try to be safe.', right: 'Big try blocks mask which line failed and swallow unrelated bugs. Small, specific handlers around risky lines keep errors visible and meaningful — safety without blindness.' },
          ],
          summary: 'try the risky, catch specific exceptions, else the happy path, finally the cleanup. Specific > bare; small blocks; do something real in the handler.',
          exerciseId: 'safe-divide',
        },
        {
          id: 'py-11-3', title: 'Raising exceptions and custom types', type: 'text', minutes: 9,
          content: P(
            'Your code can raise too: raise ValueError("age must be positive") when a rule is violated. Prefer built-in exception types (ValueError, TypeError, KeyError, FileNotFoundError) — readers already know what they mean. Raise EARLY (guard clauses at function start) so invalid data never travels deep into your logic.',
            'When built-ins cannot express your domain — a BankAccount with InsufficientFundsError, a game with InvalidMoveError — define your own: class InsufficientFundsError(Exception): pass. Custom exceptions make except clauses precise and error messages self-documenting across a large codebase.',
            'One line of philosophy: exceptions are for EXCEPTIONAL situations — conditions you cannot reasonably proceed past. Expected, routine conditions (missing optional data) are usually better handled with None returns or .get() defaults, not exceptions. Reserving exceptions for the truly unusual keeps their signal strong.',
          ),
          objectives: [
            'Raise built-in exceptions with clear messages, early',
            'Define custom exception types for domain errors',
            'Judge expected-conditions vs exceptional-conditions',
          ],
          keyTerms: [
            { term: 'raise', def: 'Trigger an exception deliberately: raise TypeError("...").' },
            { term: 'Custom exception', def: 'A class inheriting Exception for domain-specific failures.' },
          ],
          examples: [
            'def set_age(age):\n    if age < 0:\n        raise ValueError("age cannot be negative")\n    ...\nGuard clause at the top — invalid input rejected before any logic runs.',
          ],
          misconceptions: [
            { wrong: 'Exceptions are for control flow.', right: 'Using exceptions for ordinary branching (e.g. loop-until-KeyError) obscures intent and is slow. Branch with ifs; reserve raise/except for genuinely abnormal paths.' },
          ],
          summary: 'raise specific, early, with human-readable messages; subclass Exception for domain errors; keep exceptions for the exceptional — routine conditions use defaults and ifs.',
        },
        {
          id: 'py-11-4', title: 'Debugging techniques that professionals use', type: 'code', minutes: 12,
          content: P(
            'The professional debugging toolkit, cheapest first: 1) Read the traceback bottom-up — the exception line, then the last line of YOUR code. 2) Print intermediate values at key points (the poor man\'s debugger — still undefeated for quick problems). 3) Rubber-duck: explain the code line by line out loud; the bug reveals itself mid-sentence disturbingly often. 4) Binary search the bug: comment out half the code — does it still fail? Halve again. 5) Assertions as executable assumptions: assert total >= 0 — crashes loudly at the moment an assumption breaks, instead of propagating garbage. 6) The code tracer in this platform\'s Lab for watching variables change line by line.',
            'Bugs cluster where code is complex — you will find more bugs in the last function written than in the first ten. And after fixing any bug, ask "what test would have caught this?" and add it — that reflex turns debugging time into permanent quality.',
            'When truly stuck: shrink the input until it works, then grow it back until it breaks — the smallest failing case is the one you can hold in your head.',
          ),
          code: {
            lang: 'python',
            snippet: `def average(scores):
    # Assertions: turn assumptions into loud failures
    assert len(scores) > 0, "average() needs at least one score"
    total = 0
    for s in scores:
        total += s
        print(f"  [debug] adding {s}, total now {total}")   # cheap tracer
    avg = total / len(scores)
    assert 0 <= avg <= 100, f"impossible average {avg}"
    return avg

print(average([80, 90, 100]))

# The minimal failing case technique
# big list fails → try [80, 90, 100] → try [80, 90] → find the size/threshold`,
          },
          objectives: [
            'Apply the six techniques cheapest-first',
            'Use assert for assumptions that must hold',
            'Reduce any failing case to its minimal form',
          ],
          keyTerms: [
            { term: 'assert', def: 'Statement that raises AssertionError when its condition is false.' },
            { term: 'Minimal failing case', def: 'The smallest input that still reproduces the bug.' },
            { term: 'Rubber duck debugging', def: 'Explaining code aloud to expose flawed reasoning.' },
          ],
          misconceptions: [
            { wrong: 'Debugging is random trial and error.', right: 'It is a search process with a strategy: read the error, form a hypothesis, test the cheapest check first, shrink the case. Random changes ("spray and pray") almost never work and often add bugs.' },
          ],
          summary: 'Bottom-up tracebacks, print statements, rubber duck, halving, assertions, code tracer — in that cost order. Then add the regression test. Debugging is a method, not luck.',
          homework: 'Take a loop program you wrote that has a bug (or add one deliberately). Find it using each of the first four techniques, and write down which one actually caught it.',
        },
        {
          id: 'py-11-5', title: 'Module 11 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'What is wrong with this error handling?\n\ntry:\n    run_entire_program()\nexcept:\n    print("something went wrong")',
            options: [
              'Nothing — it safely catches all errors',
              'The try block is far too large and the bare except hides which error occurred and swallows even interrupts',
              'except must specify Exception:',
              'print is not allowed inside except',
            ],
            correct: 1,
            explanation: 'Two violations: the try wraps the whole program (you lose all information about WHERE it failed), and bare except catches everything including KeyboardInterrupt — the user can no longer even Ctrl-C the program. Catch specific exceptions around the specific risky lines instead.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 12 ═══════════════
    {
      id: 'py-m12', title: 'Object-Oriented Programming',
      lessons: [
        {
          id: 'py-12-1', title: 'Classes and objects: modeling the world', type: 'code', minutes: 13,
          content: P(
            'Procedural code (what you have written so far) manipulates loose data. Object-oriented programming bundles data AND behavior into objects: a Student has data (name, xp) and behavior (level_up(), study()). A class is the blueprint; an object (instance) is a thing built from it — class Student: ... defines the blueprint, ada = Student("Ada") builds a real one.',
            'The special method __init__ runs when an instance is created: it receives the new object as self and attaches its attributes (self.name = name). self is how an object refers to ITS OWN data — every method takes it as the first parameter, and Python fills it in automatically at the call site (ada.greet() passes ada as self).',
            'Methods are functions living inside a class, operating on self. The payoff compounds fast: behavior lives with the data it affects, so student.level_up() is unambiguous about what it changes, while level_up(student) could do anything. This is the core readability argument for OOP.',
          ),
          code: {
            lang: 'python',
            snippet: `class Student:
    def __init__(self, name, xp=0):
        self.name = name        # attribute: data owned by this instance
        self.xp = xp

    def level(self):
        return self.xp // 300 + 1

    def study(self, minutes):
        self.xp += minutes      # method: behavior that mutates this object
        return f"{self.name} studied for {minutes} min → level {self.level()}"

    def greet(self):
        return f"Hi, I'm {self.name} (level {self.level()})"

# Blueprint → instances
ada = Student("Ada", 750)
aya = Student("Aya")            # xp defaults to 0
print(aya.greet())
print(aya.study(45))
print(ada.greet())              # Ada's xp untouched by Aya's study`,
          },
          objectives: [
            'Define a class with __init__, attributes and methods',
            'Explain self and the class-vs-instance distinction',
            'Attach behavior to the data it operates on',
          ],
          keyTerms: [
            { term: 'Class', def: 'The blueprint defining a kind of object.' },
            { term: 'Instance / object', def: 'A concrete thing built from a class.' },
            { term: '__init__', def: 'Initializer: runs at construction to set up the object.' },
            { term: 'self', def: 'The instance itself, passed as the first method argument.' },
            { term: 'Attribute', def: 'Data stored on an object: self.name.' },
          ],
          misconceptions: [
            { wrong: 'self is a keyword or magically special.', right: 'It is purely positional convention — you could name it anything, but every Python programmer expects self. Python passes the instance as the first argument automatically.' },
            { wrong: 'Classes are just containers for functions.', right: 'They bind data to behavior: methods operate on self\'s state. A class with only static functions adds ceremony without benefit — that is a module\'s job.' },
          ],
          summary: 'class = blueprint, __init__ sets up each instance, self carries its data, methods operate on it. OOP\'s win: behavior lives beside its data, making large programs navigable.',
          exerciseId: 'bank-account',
        },
        {
          id: 'py-12-2', title: 'Attributes, methods and constructors in depth', type: 'text', minutes: 11,
          content: P(
            'Attributes come in two flavors. Instance attributes (self.x) belong to each object — Aya\'s xp and Ada\'s xp are independent. Class attributes (defined at class level, no self) belong to the CLASS and are shared by all instances: class Student: school = "ZJNU" — change Student.school and every student sees it. Use class attributes for shared constants; use instance attributes for per-object state.',
            'Methods come in three flavors, and the distinction is worth learning once now. Instance methods (normal def, self) read and write the instance. Class methods (@classmethod, cls first) act on the class itself — alternative constructors like Student.from_dict(d) are their classic job. Static methods (@staticmethod, no self/cls) are just namespaced functions — organizational, no object access.',
            'Python is dynamically flexible: attributes can be added to an instance at any time (aya.country = "DZ") — powerful, but in disciplined code __init__ should declare everything an instance will have. Readers should find the full shape of an object in one place.',
          ),
          objectives: [
            'Choose instance vs class attributes correctly',
            'Distinguish instance / class / static methods',
            'Write an alternative constructor with @classmethod',
          ],
          keyTerms: [
            { term: 'Instance attribute', def: 'Per-object data, set via self in __init__.' },
            { term: 'Class attribute', def: 'Shared class-level value, same for every instance.' },
            { term: '@classmethod', def: 'Method receiving the class (cls) — factory/alt-constructors.' },
            { term: '@staticmethod', def: 'Utility function namespaced in the class, no object access.' },
          ],
          misconceptions: [
            { wrong: 'Class attributes give each instance its own copy.', right: 'All instances SHARE the class attribute. A common bug: mutable class attribute (a list) accumulates across instances — the same trap as the mutable default argument (Module 8).' },
          ],
          summary: 'Instance data per object, class data shared by all. @classmethod builds alternative constructors; @staticmethod organizes helpers. Declare all instance attributes in __init__ for a discoverable object shape.',
        },
        {
          id: 'py-12-3', title: 'Inheritance: reusing and specializing', type: 'code', minutes: 12,
          content: P(
            'Inheritance lets a class acquire another class\'s attributes and methods, then override or extend them: class VIPStudent(Student) IS-A Student with extras. The subclass gets everything Student has, may override methods (different behavior for the same call), may extend (call the parent logic then add more via super()), and adds new attributes of its own.',
            'super() is how a subclass reaches its parent: super().__init__(...) calls the parent\'s initializer (so name/xp get set the same way for everyone), and super().greet() reuses parent behavior before customizing. Code shared through the parent is written ONCE — the economy of scale that makes inheritance worth it.',
            'Design guidance for the IS-A test: inherit when the subclass genuinely is a specialized version of the parent (VIPStudent is a Student). Do NOT inherit just to reuse code — that produces fragile hierarchies ("composition over inheritance" is the senior saying; composition — holding an object as an attribute — gets its own lesson here).',
          ),
          code: {
            lang: 'python',
            snippet: `class Student:
    def __init__(self, name, xp=0):
        self.name = name
        self.xp = xp
    def level(self):
        return self.xp // 300 + 1
    def greet(self):
        return f"{self.name}, level {self.level()}"

class VIPStudent(Student):                    # IS-A Student, with extras
    def __init__(self, name, xp=0, badge="gold"):
        super().__init__(name, xp)             # reuse parent setup
        self.badge = badge
    def greet(self):                            # override — same call, new behavior
        return f"★ VIP {super().greet()} [{self.badge} badge]"

rookie = Student("Mita", 100)
vip = VIPStudent("Ada", 900, badge="platinum")
print(rookie.greet())   # Mita, level 1
print(vip.greet())      # ★ VIP Ada, level 4 [platinum badge]
print(isinstance(vip, Student))   # True — a VIPStudent IS a Student`,
          },
          objectives: [
            'Subclass with overrides and super() calls',
            'Apply the IS-A test before inheriting',
            'Distinguish overriding from extending',
          ],
          keyTerms: [
            { term: 'Inheritance', def: 'A class deriving attributes/methods from a parent.' },
            { term: 'Override', def: 'Redefining an inherited method in the subclass.' },
            { term: 'super()', def: 'Reference to the parent class — call its methods explicitly.' },
            { term: 'IS-A relationship', def: 'The validity test: subclass genuinely IS a specialized parent.' },
          ],
          misconceptions: [
            { wrong: 'Inheritance is for reusing code you like.', right: 'That creates brittle hierarchies. Inheritance models genuine specialization (IS-A). For mere code reuse, prefer composition — include an object as an attribute and delegate to it.' },
          ],
          summary: 'Subclass inherits, overrides with the same call shape, extends via super(). Inheritance = IS-A specialization; plain reuse wants composition, not parentage.',
        },
        {
          id: 'py-12-4', title: 'Encapsulation and properties', type: 'text', minutes: 10,
          content: P(
            'Encapsulation is protecting an object\'s insides so outside code cannot put it in an invalid state. Python\'s mechanism is the underscore convention: _balance means "internal — do not touch directly". The stronger __name (double underscore) triggers name mangling (_ClassName__name) making accidental access harder. There are no truly private fields in Python — the culture is "we are all consenting adults" — but the convention is universally respected and enforced by linters.',
            'The @property decorator is the professional finishing touch: it lets you expose an attribute-like access that actually runs a method. @property def balance(self): return self._balance makes account.balance a computed/controlled read; pairing it with a setter lets you VALIDATE on assignment (rejecting negative balances). Callers keep the simple attribute syntax while the class keeps control.',
            'Why bother? Because invariants — rules that must always hold (balance ≥ 0, age ≥ 0) — belong inside the class, enforced at the boundary. Code that reaches in and pokes _balance bypasses every guarantee the class exists to provide.',
          ),
          objectives: [
            'Apply underscore conventions for internal state',
            'Expose controlled access via @property',
            'Enforce invariants at the class boundary',
          ],
          keyTerms: [
            { term: 'Encapsulation', def: 'Bundling data with controlled access so invariants hold.' },
            { term: 'Name mangling', def: '__name → _ClassName__name — privacy by convention, not force.' },
            { term: '@property', def: 'Method exposed as attribute-style access (optionally validated).' },
            { term: 'Invariant', def: 'A condition that must never be violated (balance ≥ 0).' },
          ],
          misconceptions: [
            { wrong: 'Encapsulation means making fields private like Java.', right: 'Python relies on convention (underscores) + properties + culture. The goal is not secrecy — it is that invalid states become unrepresentable because every mutation passes through a validating method.' },
          ],
          summary: '_internal by convention, __mangled when it matters, @property for controlled attribute-style access. Encapsulation exists so invariants survive contact with the outside world.',
        },
        {
          id: 'py-12-5', title: 'Polymorphism, abstraction and composition', type: 'text', minutes: 12,
          content: P(
            'Polymorphism — "many shapes" — means different objects respond to the SAME call with their OWN behavior: for s in [rookie, vip]: s.greet() greets each correctly without asking which class it is. The loop knows only that each item can greet; each class supplies its own version. This is OOP\'s payoff: new classes plug into old loops unchanged.',
            'Abstraction (Python\'s abc module) formalizes interfaces: class Shape(ABC) with @abstractmethod def area(self) — Shape cannot be instantiated, and every subclass MUST implement area. Abstract base classes are contracts: "if you claim to be a Shape, you must compute an area." They catch missing implementations at construction time instead of mid-run.',
            'Composition — building classes that CONTAIN other objects — is the flexible alternative to deep inheritance. A Team has Students (self.members: list[Student]); a Car has an Engine. The containing class delegates work to its parts. Where inheritance hard-wires a family tree at design time, composition wires parts together at object-creation time — easier to change, test, and reason about. Prefer composition for reuse; reserve inheritance for true IS-A specialization.',
          ),
          objectives: [
            'Exploit polymorphism: same call, per-class behavior',
            'Define abstract contracts with abc and @abstractmethod',
            'Choose composition over inheritance for reuse',
          ],
          keyTerms: [
            { term: 'Polymorphism', def: 'Different classes responding to the same method call differently.' },
            { term: 'ABC / @abstractmethod', def: 'Abstract base class forcing subclasses to implement methods.' },
            { term: 'Composition', def: 'A class built from contained objects; delegates to its parts.' },
          ],
          examples: [
            'def total_area(shapes): return sum(s.area() for s in shapes) — works for Circle, Square, Triangle alike; new shape classes plug in with zero changes to this function.',
          ],
          misconceptions: [
            { wrong: 'More inheritance = more OOP = better design.', right: 'Deep hierarchies are rigid and dreaded in practice. Modern Python favors flat hierarchies, composition, and duck typing ("if it walks like a duck…") — behavior over lineage.' },
          ],
          summary: 'Polymorphism: one call, many behaviors. ABCs: enforce contracts. Composition: assemble objects from parts. Together they are the toolkit for large, changeable programs — the capstone project awaits.',
        },
        {
          id: 'py-12-6', title: 'Capstone design: a student-management system', type: 'code', minutes: 15,
          content: P(
            'The capstone fuses Modules 7-12: a Student class, a StudentManager that holds a dict of students and exposes add/search/list/average, file persistence to JSON (Module 10), and input validation (Module 11). This is the shape of the project graded in the Practice Lab — study the skeleton, then build YOUR version feature by feature: add remove(), top_student(), and CSV export as stretch goals.',
            'Design walkthrough: the manager owns the collection (dict, keyed by name for instant lookup — Module 7\'s access-pattern rule); each operation is one small method; persistence is save()/load() around JSON; the user interface stays a thin loop that calls manager methods. Notice that NO function here does two jobs — the six design rules from Module 8 are all visibly applied.',
          ),
          code: {
            lang: 'python',
            snippet: `import json

class Student:
    def __init__(self, name, score=0):
        self.name = name
        self.score = score

class StudentManager:
    def __init__(self):
        self._students = {}                     # name -> Student (dict: fast lookup)
    def add(self, name, score):
        self._students[name] = Student(name, score)
    def get(self, name):
        return self._students.get(name)
    def average(self):
        if not self._students:
            return 0
        return sum(s.score for s in self._students.values()) / len(self._students)
    def save(self, path="students.json"):
        with open(path, "w") as f:
            json.dump({n: s.score for n, s in self._students.items()}, f, indent=2)

db = StudentManager()
db.add("Ada", 95); db.add("Aya", 88)
print("Average:", db.average())
db.save()
print("Saved. Aya's score:", db.get("Aya").score)`,
          },
          objectives: [
            'Design a multi-class system with composition and dict storage',
            'Integrate file persistence and validation patterns',
            'Grow the system with your own features',
          ],
          summary: 'Manager owns a dict of objects; methods are one-job; JSON persistence via save/load; UI stays thin. Add remove, top_student and CSV export in the Lab — this is genuinely how real CRUD apps are structured.',
          exerciseId: 'bank-account',
        },
        {
          id: 'py-12-7', title: 'Module 12 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'What does super().__init__(name) do inside VIPStudent.__init__?',
            options: [
              'Creates a new standalone parent object',
              'Calls the parent class\'s initializer so inherited attributes get set up the same way for every instance',
              'Makes the parent class inherit from VIPStudent',
              'Nothing — it is documentation',
            ],
            correct: 1,
            explanation: 'super() reaches the parent class; super().__init__(name) runs Student\'s initializer so self.name and self.xp are established, then the subclass adds its own attributes. It is how subclasses extend rather than replace parent setup.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 13 ═══════════════
    {
      id: 'py-m13', title: 'Advanced Python',
      lessons: [
        {
          id: 'py-13-1', title: 'Iterators and generators: lazy sequences', type: 'text', minutes: 12,
          content: P(
            'An iterator is an object that produces values ONE AT A TIME, on demand, remembering where it is. Any object with __next__() is an iterator; calling next() yields the following value until exhaustion raises StopIteration. That is the engine underneath every for loop you have written.',
            'A generator is the easiest way to build iterators: a function using yield instead of return. Calling it returns a generator object — no code runs yet. Each next() resumes the function until the next yield, which produces one value and FREEZES the function\'s state. Memory magic: generators never materialize the whole sequence — range(10**9) costs nothing, and processing a 10 GB file streams it line by line.',
            'Generator expressions share comprehension syntax with parentheses: (x * x for x in nums). They compose with built-ins (sum(x * x for x in nums) — sum of squares in one line, constant memory) and feed each other in pipelines. Laziness is the theme: compute each value exactly when needed, and only if needed.',
          ),
          objectives: [
            'Explain next()/StopIteration as the iteration protocol',
            'Build generators with yield and explain their frozen-state behavior',
            'Use generator expressions for memory-efficient pipelines',
          ],
          keyTerms: [
            { term: 'Iterator', def: 'Object producing one value per next(), then StopIteration.' },
            { term: 'Generator', def: 'Function with yield — builds iterators with automatic state.' },
            { term: 'Lazy evaluation', def: 'Producing values on demand rather than all at once.' },
          ],
          misconceptions: [
            { wrong: 'yield is just return inside a loop.', right: 'return exits forever; yield FREEZES the function mid-loop, and the next call resumes right after the yield. The function\'s entire local state is preserved between calls — that is the entire mechanism.' },
            { wrong: 'Generators are an optimization you can skip.', right: 'They change what is possible: streaming gigabyte files, infinite sequences (count()), and pipelined data processing all rely on laziness. Data-heavy Python is generator-heavy Python.' },
          ],
          summary: 'Iterators yield one value at a time via next(); generators build them with yield, freezing and resuming state. Laziness = constant memory on huge data. Generator expressions: (x for x in it).',
        },
        {
          id: 'py-13-2', title: 'Decorators: functions that wrap functions', type: 'code', minutes: 12,
          content: P(
            'A decorator takes a function, wraps it with extra behavior, and returns the wrapper. Because functions are objects, they can be passed around, stored, and — crucially — wrapped. The @decorator syntax above a def is sugar: @timer def work(): ... is exactly work = timer(work).',
            'The classic pattern is three nested layers: the outer takes the original function; the middle (wrapper(*args, **kwargs)) adds before/after behavior around calling it; wrapper returns the middle, so the name now points at the enhanced version. functools.wraps(original) copies metadata (name, docstring) onto the wrapper — without it, help() lies.',
            'Where you have already met this: @property, @classmethod, @staticmethod, @abstractmethod — all decorators. Where you will use it: timing, logging, caching (@functools.lru_cache memorizes results — the difference between a slow recursive fib and an instant one), access control, retries. The fib exercise in the Lab uses caching to show a 1000× speedup on the same code.',
          ),
          code: {
            lang: 'python',
            snippet: `import functools, time

def timer(func):
    @functools.wraps(func)
    def wrapper(*args, **kwargs):
        start = time.time()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.time() - start:.4f}s")
        return result
    return wrapper

@timer
def slow_sum(n):
    total = 0
    for i in range(n):
        total += i
    return total

print(slow_sum(1_000_000))

# Caching: pure functions become O(1) on repeats
@functools.lru_cache(maxsize=None)
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(200))   # instant — uncached, this would take longer than the universe`,
          },
          objectives: [
            'Read and write the decorator pattern (outer/middle/wrapper)',
            'Explain @syntax as rebinding the name',
            'Apply @lru_cache to memoize pure functions',
          ],
          keyTerms: [
            { term: 'Decorator', def: 'Callable that wraps a function to add behavior.' },
            { term: 'Higher-order function', def: 'A function that takes or returns functions.' },
            { term: 'Memoization', def: 'Caching results of pure functions by arguments.' },
          ],
          misconceptions: [
            { wrong: 'Decorators are exotic magic.', right: 'They are just functions — function-in, function-out. The "magic" feeling dissolves the moment you see work = timer(work) is ALL @timer does.' },
          ],
          summary: 'Decorators wrap functions with @syntax sugar. The three-layer pattern + @wraps covers 95% of real use; @lru_cache turns exponential recursion into instant lookups.',
          exerciseId: 'fib-memo',
        },
        {
          id: 'py-13-3', title: 'Type hints and regular expressions', type: 'text', minutes: 12,
          content: P(
            'Python is dynamically typed, but since 3.5 it supports TYPE HINTS — annotations that document and verify types without changing runtime behavior: def add(a: int, b: int) -> int: return a + b. Editors use them for autocomplete and error squiggles; mypy (a static checker) turns them into compile-time-style guarantees. Professionals annotate public function signatures — the contract — and let internals stay light.',
            'Regular expressions (the re module) are a mini-language for pattern matching in text: \\d+ digits, \\w+ word characters, [a-z] ranges, ^ anchor start, $ anchor end, . any char. Use raw strings (r"\\d+") so backslashes survive. Three entry points: re.search (first match anywhere), re.findall (all matches as strings), re.sub (replace by pattern — its second argument can be a replacement template, even a function).',
            'Keep regexes humble: they are perfect for email-shaped validation, log parsing and extracting numbers; they become write-only puzzles for nested structures — at that point, use a real parser (or JSON). Also: validate, do not perfectly match — the fully correct email regex is two pages long; a practical one that catches typos suffices.',
          ),
          objectives: [
            'Annotate function signatures with type hints',
            'Write practical regexes with search/findall/sub',
            'Know when regex is the wrong tool',
          ],
          keyTerms: [
            { term: 'Type hint', def: 'Annotation of expected types — documentation checked by tools, ignored at runtime.' },
            { term: 'Pattern (regex)', def: 'A text description of a string shape, matched by the re engine.' },
            { term: 'Raw string (r"")', def: 'String where backslashes are literal — required for regexes.' },
          ],
          examples: [
            're.sub(r"\\d+", "#", "room 12, floor 3") → "room #, floor #" — redact digits in one line.',
            'if re.fullmatch(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}", email): — the practical email check.',
          ],
          misconceptions: [
            { wrong: 'Type hints make Python static, losing flexibility.', right: 'They are optional, ignored at runtime, and graduated — annotate where contracts matter, leave exploratory code bare. You keep the flexibility and gain the safety net.' },
            { wrong: 'Regex can parse anything.', right: 'Regular expressions cannot handle nesting (HTML, JSON). Famous last words: "I will just regex the HTML." Use the right parser for structured data.' },
          ],
          summary: 'Type hints document contracts (mypy verifies) without runtime cost. Regex with raw strings handles pattern-shaped text — search/findall/sub cover daily needs; structured data deserves real parsers.',
        },
        {
          id: 'py-13-4', title: 'Working with APIs', type: 'code', minutes: 12,
          content: P(
            'An API (Application Programming Interface) is how programs talk to programs. Web APIs over HTTP are the dominant form: your code sends a request (GET to read, POST to create, PUT/PATCH to update, DELETE to remove) to a URL; a server answers with a status code and usually JSON. GET https://api.example.com/users/42 reads user 42; 200 means success, 404 not found, 500 server error — the status code is the first thing to check.',
            'Python\'s requests library is the client of choice: response = requests.get(url, params={...}, timeout=10) — then response.status_code, response.json() (parse the JSON body — Module 10 makes this familiar), response.raise_for_status() (turn bad statuses into exceptions, so failures are loud). The timeout argument is not optional in production code — without it, a hung server hangs your program forever.',
            'API literacy is the modern superpower: weather, maps, translation, payments, every AI service — all are HTTP+JSON. The workflow is always the same four lines: request → check status → parse JSON → use the data. Most services need an API key sent as a header (Authorization or X-API-Key) — keys are secrets, never committed to git.',
          ),
          code: {
            lang: 'python',
            snippet: `# Pattern of every API call (requests library)
import requests

# response = requests.get(
#     "https://api.example.com/weather",
#     params={"city": "Jinhua"},
#     headers={"X-API-Key": "your_key_here"},
#     timeout=10,
# )
# response.raise_for_status()        # bad status → exception (loud failure)
# data = response.json()             # JSON → Python dict/list
# print(data["temperature"])

# Same shape against a free, key-less API (JSONPlaceholder — for practice)
response = requests.get("https://jsonplaceholder.typicode.com/users/1", timeout=10)
print("Status:", response.status_code)
user = response.json()
print(user["name"], "·", user["email"])`,
          },
          objectives: [
            'Explain HTTP verbs and status codes',
            'Write the request → check → parse → use workflow',
            'Always set timeouts; treat API keys as secrets',
          ],
          keyTerms: [
            { term: 'HTTP verb', def: 'The action of a request: GET/POST/PUT/PATCH/DELETE.' },
            { term: 'Status code', def: 'The server\'s verdict: 2xx ok, 4xx your mistake, 5xx their fault.' },
            { term: 'requests', def: 'The third-party library for HTTP calls.' },
            { term: 'raise_for_status()', def: 'Turn 4xx/5xx responses into exceptions — fail loudly.' },
          ],
          misconceptions: [
            { wrong: 'If the code runs without crashing, the API call worked.', right: 'Failed HTTP calls often return perfectly parseable JSON (an error object). Checking response.status_code or calling raise_for_status() is what separates robust clients from silent garbage.' },
          ],
          summary: 'APIs = HTTP verbs + JSON + status codes. The four-line pattern (request, raise_for_status, json(), use) plus a timeout covers professional usage. Keys are secrets.',
        },
        {
          id: 'py-13-5', title: 'Basic testing with pytest', type: 'text', minutes: 11,
          content: P(
            'Testing is checking that code does what it claims — automatically, forever. You have already written tests informally: the assert statements in exercises are unit tests. pytest turns them into a professional practice: write test functions named test_* in files named test_*.py, and pytest finds and runs them all, reporting pass/fail per test with beautiful diffs.',
            'A good unit test is small, focused, and checks one behavior — including the EDGE CASES: empty input, zero, negative, huge. The test for sum_list: [], [0], [1], [-1, 1]. Arrange-Act-Assert is the structure: set up inputs, call the function, assert the expected result. One AAA block per test.',
            'The mindset shift that defines professional practice: write the test BEFORE or alongside the function (test-driven development), and whenever you fix a bug, add its test first (regression test). The Lab\'s exercise checker is exactly this machinery — you have been reading test output since Module 5; now you can author it.',
          ),
          code: {
            lang: 'python',
            snippet: `# test_math_utils.py — pytest discovers every test_* function
# from math_utils import sum_list
#
# def test_sum_empty():
#     assert sum_list([]) == 0
#
# def test_sum_positive():
#     assert sum_list([1, 2, 3]) == 6
#
# def test_sum_negative():
#     assert sum_list([-1, 1]) == 0
#
# Run:  pytest -v   → 3 passed in 0.02s`,
          },
          objectives: [
            'Write pytest tests with the AAA structure',
            'Cover edge cases deliberately',
            'Add a regression test for every fixed bug',
          ],
          keyTerms: [
            { term: 'Unit test', def: 'A small automated check of one function\'s behavior.' },
            { term: 'pytest', def: 'Python\'s dominant testing framework (pip install pytest).' },
            { term: 'Edge case', def: 'Inputs at the extremes: empty, zero, negative, maximum.' },
            { term: 'Regression test', def: 'A test pinning fixed behavior so bugs cannot return.' },
          ],
          misconceptions: [
            { wrong: 'Tests are for big teams and big projects.', right: 'The smallest script benefits: after ANY change, one command tells you if you broke something. The confidence to refactor is bought entirely with tests.' },
          ],
          summary: 'pytest + test_* functions + AAA structure + edge cases. Write tests with the code, add one per fixed bug. This is the professional safety net under everything you build.',
        },
        {
          id: 'py-13-6', title: 'Module 13 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'A generator function contains a loop with yield inside. What happens on the first next() call?',
            options: [
              'The whole function runs to completion immediately',
              'The function runs from the start until the first yield, produces that value, and freezes until the next call',
              'It raises StopIteration immediately',
              'It restarts the function every call',
            ],
            correct: 1,
            explanation: 'Generators are lazy: next() resumes the function right where it left off (or from the start the first time), runs to the next yield, emits that single value, and suspends — local variables intact — until the following next().',
          },
        },
      ],
    },

    // ═══════════════ MODULE 14 ═══════════════
    {
      id: 'py-m14', title: 'Python for Data Analysis',
      lessons: [
        {
          id: 'py-14-1', title: 'NumPy: fast arrays and vectorized math', type: 'text', minutes: 12,
          content: P(
            'NumPy is the foundation of Python data science: ndarray, an N-dimensional array holding numbers of ONE type, stored contiguously and processed in optimized C — typically 10-100× faster than Python loops on the same data. The mental shift: operate on the WHOLE array at once (vectorization), never element-by-element.',
            'Creation: np.array([1, 2, 3]), np.zeros(5), np.arange(0, 10, 2), np.linspace(0, 1, 5). Math applies elementwise: prices * 1.1 raises every price 10% in one expression — no loop, no list comprehension. Boolean masks filter: scores[scores >= 60] selects the passing scores, again without a loop.',
            'Why it matters beyond speed: pandas (the next lesson), scikit-learn, matplotlib — the entire data stack — sits on NumPy arrays. A little fluency here pays off everywhere downstream. (Note: the browser Lab runs core Python without NumPy/pandas — install them locally with pip install numpy pandas when you work through this module on your machine.)',
          ),
          objectives: [
            'Create and shape ndarrays',
            'Apply vectorized arithmetic and boolean masking',
            'Explain why vectorization beats loops (speed + readability)',
          ],
          keyTerms: [
            { term: 'ndarray', def: 'NumPy\'s homogeneous, N-dimensional fast array.' },
            { term: 'Vectorization', def: 'Whole-array operations instead of element loops.' },
            { term: 'Boolean mask', def: 'A True/False array used to select elements.' },
          ],
          examples: [
            'scores = np.array([88, 45, 92, 61]); scores[scores >= 60] → [88 92 61]. One line, no loop.',
            'prices * 1.1, temperatures_c * 9/5 + 32 — unit conversions and markups as single expressions.',
          ],
          misconceptions: [
            { wrong: 'NumPy arrays are just lists with extra steps.', right: 'Lists hold ANY objects (slow, scattered memory); ndarrays hold one type in a tight block (fast, vectorized math, 2-D grids). They solve different problems — lists for mixed collections, arrays for numeric computation.' },
          ],
          summary: 'ndarray + vectorization + boolean masks. Whole-array thinking replaces loops for numeric work — the pattern underlying everything in the data stack.',
        },
        {
          id: 'py-14-2', title: 'pandas: Series and DataFrames', type: 'text', minutes: 13,
          content: P(
            'pandas brings Excel-like tables to Python: the DataFrame (rows × labeled columns) is its core object, built on NumPy for speed. Create from dicts, read from files (pd.read_csv, pd.read_excel). The first moves of every analysis are identical: df.head() to peek, df.info() for column types and missing counts, df.describe() for distributions.',
            'Selection: df["col"] one column (a Series), df[["a", "b"]] several, df.loc[rows, cols] by label, df.iloc[rows, cols] by position, df[df["age"] > 30] boolean filtering — the pandas superpower. And groupby: split-apply-combine — df.groupby("track")["score"].mean() is a pivot table in one line.',
            'Two habits separate fluent from struggling pandas users: name columns explicitly and early (df.rename), and CHAIN operations in one readable pipeline per analysis step: df[df.score >= 60].groupby("track").size() reads like the question it answers. The companion course "Data Analysis with Python" extends this module into a full curriculum.',
          ),
          objectives: [
            'Inspect any DataFrame with head/info/describe',
            'Select with [], loc, iloc and boolean masks',
            'Answer questions with groupby aggregations',
          ],
          keyTerms: [
            { term: 'DataFrame', def: 'pandas table: labeled rows and columns over NumPy.' },
            { term: 'Series', def: 'A single labeled column — the 1-D building block.' },
            { term: 'groupby', def: 'Split rows by a key, aggregate per group, combine results.' },
            { term: 'Pipeline', def: 'Chained selection → filter → groupby reading like a question.' },
          ],
          examples: [
            'df.groupby("city")["population"].sum().sort_values(ascending=False).head() — the five biggest cities by population, as one pipeline.',
          ],
          misconceptions: [
            { wrong: 'pandas replaces everything you learned.', right: 'pandas BUILDS on it: loops become vectorization, dicts become DataFrames, comprehensions become .apply. Your Python fundamentals are the foundation pandas stands on.' },
          ],
          summary: 'head/info/describe to inspect; []/loc/iloc to select; boolean masks to filter; groupby to aggregate. One pipeline per question — and everything runs on your Module 7 foundations.',
        },
        {
          id: 'py-14-3', title: 'Data cleaning: the 80% of the job', type: 'text', minutes: 12,
          content: P(
            'Real-world data is dirty: missing values, wrong types, duplicates, inconsistent categories ("China", "china ", "CHINA"), impossible outliers (age = 250). Data scientists spend most of their working time on exactly this — cleaning — which is why the cleaning toolkit is the highest-value pandas skill.',
            'The core moves: df.isna().sum() audits missingness per column; df.dropna() drops rows with gaps while df["col"].fillna(default) or fillna(df["col"].mean()) repairs them; df.drop_duplicates() removes repeat rows; df["col"].astype(int) fixes types; df["col"].str.strip().str.lower() normalizes text categories; and outlier handling caps or flags impossible values with boolean conditions.',
            'The decision framework: DROP when missing rows are few and random; FILL (impute) when data is valuable and the column matters; INVESTIGATE when missingness clusters (missing income might mean unemployment — filling would hide real signal). Cleaning choices are ANALYSIS decisions, not mechanical defaults — always look before you fix.',
          ),
          objectives: [
            'Audit missingness, duplicates and types systematically',
            'Choose drop vs fill vs investigate per column',
            'Normalize categories and flag outliers',
          ],
          keyTerms: [
            { term: 'Missing value (NaN)', def: 'Absent data — pandas represents it as NaN.' },
            { term: 'Imputation', def: 'Filling missing values with estimates (mean, median, mode).' },
            { term: 'Outlier', def: 'A value far outside the plausible range of its column.' },
          ],
          misconceptions: [
            { wrong: 'df.dropna() at the top of every script is best practice.', right: 'Blind dropping can silently delete half your data — and the rows WITH gaps often differ systematically (they ARE the signal). Audit first, then decide per column.' },
          ],
          summary: 'isna/dropna/fillna/drop_duplicates/astype + text normalization + outlier flags. Cleaning is analysis: look first, then drop, fill or investigate — never mechanically.',
        },
        {
          id: 'py-14-4', title: 'Data visualization and real datasets', type: 'text', minutes: 11,
          content: P(
            'matplotlib is the plotting foundation: plt.plot(x, y) for trends, plt.bar for comparisons, plt.hist for distributions, plt.scatter for relationships. Its two interfaces confuse everyone once: plt.* commands (quick scripts) vs fig, ax = plt.subplots() then ax.plot(...) (explicit, recommended for anything you will touch twice). Learn the ax style; it scales.',
            'Visualization is FOR A QUESTION. Before plotting, write the question ("did scores improve across semesters?"), then pick the ONE chart shape that answers it: trend → line, comparison → bar, distribution → histogram, relationship → scatter. A chart without a question is decoration; a well-chosen chart is an argument.',
            'The capstone workflow ties the module together: read a real dataset (your school\'s exam CSV, a Kaggle starter like the Titanic or Iris dataset), clean it (previous lesson), aggregate with groupby, and plot the answer. That read → clean → group → plot loop is genuinely the daily work of data analysts — and now your final project.',
          ),
          objectives: [
            'Plot the four fundamental chart types with the ax interface',
            'Choose chart shape by the question being asked',
            'Run the complete read-clean-group-plot workflow',
          ],
          keyTerms: [
            { term: 'Histogram', def: 'Distribution of one numeric column in bins.' },
            { term: 'Scatter plot', def: 'Pairs of values as points — exposes relationships.' },
            { term: 'Axes (ax) interface', def: 'The explicit matplotlib style: fig, ax = plt.subplots().' },
          ],
          summary: 'Line/bar/hist/scatter chosen by question, drawn via the ax interface. The analyst\'s loop — read, clean, group, plot — is your Module 14 project. Congrats: you have now covered the full Python curriculum.',
          homework: 'Final data project: take (or invent) a CSV of 30+ rows with at least one numeric and one categorical column. Clean it, compute three groupby aggregations, and produce one matplotlib chart per aggregation — each titled with the question it answers.',
        },
        {
          id: 'py-14-5', title: 'Module 14 checkpoint', type: 'quiz', minutes: 6,
          quiz: {
            question: 'df.groupby("city")["sales"].mean() does what, exactly?',
            options: [
              'Sorts rows by city and averages every column',
              'Splits rows into groups by city, computes the mean of the sales column within each group, and returns one row per city',
              'Computes one overall mean of sales, ignoring city',
              'Returns the cities with the highest total sales',
            ],
            correct: 1,
            explanation: 'groupby("city") splits the table into one sub-table per city; ["sales"].mean() computes the mean of the sales column inside each sub-table; results combine into a Series indexed by city. Split → apply → combine.',
          },
        },
      ],
    },

    // ═══════════════ MODULE 15 ═══════════════
    {
      id: 'py-m15', title: 'Practical Projects',
      lessons: [
        {
          id: 'py-15-1', title: 'Project 1 — Calculator and number-guessing game', type: 'code', minutes: 20,
          content: P(
            'Project 1A: a four-function calculator loop. Read two numbers and an operator, dispatch on the operator, print the result, loop until the user quits. Skills: input + casting (Module 2), conditionals (Module 4), loop control (Module 5), division-by-zero handling (Module 11 — the one error you must anticipate).',
            'Project 1B: number-guessing game with random. The program picks randint(1, 100), the user guesses, hints "too high"/"too low", and the game counts attempts until correct — then offers to play again. Skills: random, while with unknown count, the accumulator pattern for attempt counting, and a bounded loop as the stretch goal.',
            'Build order that works: write the skeleton with hardcoded inputs FIRST, verify the logic with prints, then swap in input(). Debugging half a program is twice as hard as debugging a working one with one new line.',
          ),
          code: {
            lang: 'python',
            snippet: `# 1B skeleton — finish it in the Lab
from random import randint

secret = randint(1, 100)
attempts = 0
while True:
    guess = int(input("Guess 1-100: "))
    attempts += 1
    if guess < secret:
        print("Too low!")
    elif guess > secret:
        print("Too high!")
    else:
        print(f"Correct in {attempts} attempts!")
        break`,
          },
          objectives: [
            'Build two complete interactive programs from scratch',
            'Apply input-validation and loop-control patterns',
            'Develop with hardcoded inputs first, then wire interactivity',
          ],
          summary: 'Calculator (validation + dispatch) and guessing game (random + bounded while). Ship both, then reread your code against the Module 8 design rules — you will see how far you have come.',
        },
        {
          id: 'py-15-2', title: 'Project 2 — Student management system', type: 'code', minutes: 25,
          content: P(
            'Project 2 is the Module 12 capstone, now a full CLI application: a menu loop offering add / list / search / average / save / quit over a StudentManager class, with JSON persistence. This is the smallest possible "real application" — and architecturally the same shape as web apps you will build later (a menu ≈ routes; the manager ≈ a service layer; the JSON file ≈ a database).',
            'Requirements checklist: (1) Student class with name + score, (2) manager with dict storage and one-job methods, (3) menu loop dispatching to manager methods, (4) load on start / save on every mutation, (5) graceful handling of bad input (try/except around every cast), (6) stretch: remove(), top_student(), CSV export.',
            'Grade yourself against the six Module 8 design rules — one job per function, verb names, explicit returns, guard clauses. This project, cleanly built, is portfolio-worthy for a first-semester student.',
          ),
          code: {
            lang: 'python',
            snippet: `# The menu-loop spine (manager from Module 12)
# while True:
#     cmd = input("[a]dd [l]ist [s]earch [v]erage [q]uit: ").strip().lower()
#     if cmd == "a":
#         name = input("Name: ")
#         try:
#             score = int(input("Score: "))
#         except ValueError:
#             print("Score must be a number."); continue
#         db.add(name, score); db.save()
#     elif cmd == "l":
#         for s in db._students.values(): print(f"{s.name}: {s.score}")
#     elif cmd == "v":
#         print("Average:", db.average())
#     elif cmd == "q":
#         db.save(); break
#     else:
#         print("Unknown command.")`,
          },
          objectives: [
            'Assemble a complete CRUD application',
            'Integrate classes, dicts, files, loops and error handling',
            'Self-assess against professional design rules',
          ],
          summary: 'The student-management system is your graduation project: classes + dict + menu + JSON + validation. Six rules, one app. Build it without looking, then compare.',
        },
        {
          id: 'py-15-3', title: 'Project 3 — Expense tracker and file organizer', type: 'text', minutes: 20,
          content: P(
            'Project 3A: expense tracker. Record expenses (amount, category, note) into a CSV or JSON file; list them; total by category via a dict accumulator (or pandas if you finished Module 14). Stretch: monthly summary and a bar chart of spending by category. Skills: file persistence (10), dict accumulation (7), formatting (6).',
            'Project 3B: file organizer — a genuinely useful utility. Scan a folder with os.listdir; route each file into subfolders by extension: images/, docs/, code/, other/ — creating folders with os.makedirs. It is ~40 lines and will tidy your real Downloads folder on the first run. Skills: os/pathlib (10), string inspection (6), conditionals (4).',
            'These two teach the same meta-lesson: software earns its keep by AUTOMATING boring work. The best beginner projects are tools you actually use — you will maintain, extend and care about a tool that saves you an hour a week.',
          ),
          objectives: [
            'Persist structured records and aggregate them',
            'Manipulate the real filesystem safely',
            'Build tools you personally use',
          ],
          keyTerms: [
            { term: 'CRUD', def: 'Create, Read, Update, Delete — the four database operations.' },
            { term: 'Utility script', def: 'A small program automating a practical task.' },
          ],
          summary: 'Expense tracker (persistence + aggregation) and file organizer (os/pathlib in anger). Aim every project at automation you can feel — that is how software thinking becomes a habit.',
        },
        {
          id: 'py-15-4', title: 'Project 4 — Quiz application with file storage', type: 'text', minutes: 20,
          content: P(
            'Build a quiz engine, meta-appropriately, as your Project 4: questions live in a JSON file (a list of {"question", "options", "answer_index"} — the exact shape of this platform\'s own lessons); the program loads them, asks each in turn with input(), validates the choice with try/except, scores, and at the end shows a grade and the questions missed.',
            'Skills integration: JSON load (10), loops with counters (5), input validation (11), string formatting (6) — and one stretch: let the user pick a difficulty and filter questions accordingly, which teaches data-modeling with fields.',
            'The deepest lesson of Project 4 is separation of DATA from LOGIC: questions are content, the engine is code. Add 50 new questions and the engine does not change by one character. That separation — content as data, behavior as code — is the architectural idea behind this entire platform, and now you have built a miniature of it.',
          ),
          objectives: [
            'Separate content (JSON data) from logic (engine)',
            'Build a robust interactive scoring flow',
            'Model question data with fields and filtering',
          ],
          summary: 'Quiz engine: JSON questions + scoring loop + validation. Content/logic separation is the architectural takeaway — you have now built a tiny SkillQuest yourself.',
        },
        {
          id: 'py-15-5', title: 'Project 5 — Data analysis capstone', type: 'text', minutes: 25,
          content: P(
            'The capstone combines Modules 13-14 into one end-to-end analysis: pick a real dataset (school records, a Kaggle beginner set like Iris or Titanic, or sports data you care about), and deliver a one-page written analysis with three charts. Pipeline: load → head/info/describe → clean (missing, duplicates, types) → three groupby questions → one matplotlib chart per question → three sentences answering each question in words.',
            'What "done" looks like: a stranger reading your page learns the dataset\'s story — its size, its dirt, its three biggest patterns — without seeing your code. Charts titled with QUESTIONS ("Which track scores highest?"), not nouns ("Scores"). Words that commit to answers with numbers.',
            'And with Project 5, the course is complete: you began in Module 1 unable to write a line, and you finish able to load real data, clean it, analyze it, visualize it, and communicate it. That arc — from print("Hello") to published analysis — is genuinely the foundation of a data career. The next courses on this platform (Data Analysis, Machine Learning, Deep Learning) all start exactly here.',
          ),
          objectives: [
            'Execute the complete read-clean-analyze-visualize pipeline',
            'Communicate findings in words with numbers',
            'Title charts with questions, captions with answers',
          ],
          summary: 'Dataset → cleaning → three groupby questions → three titled charts → three sentences each. Finish this and you have completed the flagship: zero to data-capable Python.',
        },
        {
          id: 'py-15-6', title: 'Final assessment', type: 'quiz', minutes: 10,
          quiz: {
            question: 'Course-complete check: which line creates a generator expression producing squares of 0-4?',
            options: [
              '[x ** 2 for x in range(5)]',
              '(x ** 2 for x in range(5))',
              '{x ** 2 for x in range(5)}',
              'x ** 2 for x in range(5)',
            ],
            correct: 1,
            explanation: 'Square brackets build a LIST (all values now, stored in memory); parentheses build a GENERATOR (lazy, one value at a time); braces build a SET. Same expression, three containers, three behaviors — the comprehension family in one question.',
          },
        },
      ],
    },
  ],
  published: true,
};
