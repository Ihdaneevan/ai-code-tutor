import React, { useEffect, useState } from 'react';
import { NavLink, Routes, Route, useNavigate } from 'react-router-dom';
import { BookOpen, BrainCircuit, ChartNoAxesCombined, Code2, House, LogOut, Menu, Play, Settings, Sparkles, Trophy, UserRound, X, ChevronRight, Flame, Terminal, Lightbulb, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import Tutor from './pages/Tutor';

const links = [
  ['Overview','/dashboard',House],['AI Tutor','/tutor',BrainCircuit],['Learn','/learn',BookOpen],['Practice','/practice',Trophy],['Playground','/playground',Code2],['Profile','/profile',UserRound]
];
const lessons = ['Python Fundamentals','Variables & Data Types','Conditional Statements','Loops and Functions'];
function Sidebar({open,onClose,studentName}) { const initials=(studentName.trim()[0]||"S").toUpperCase(); return <><div className={`mobile-scrim ${open?'show':''}`} onClick={onClose}/><aside className={`sidebar ${open?'open':''}`}><div className="brand"><div className="brand-mark"><Code2 size={22}/></div><span>code<span className="brand-accent">buddy</span></span><button className="icon-btn close-nav" onClick={onClose}><X/></button></div><div className="side-label">WORKSPACE</div><nav>{links.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={onClose} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span>{label==='AI Tutor'&&<span className="new-pill">AI</span>}</NavLink>)}</nav><div className="sidebar-bottom"><div className="streak-card"><div className="streak-icon"><Flame size={19}/></div><div><b>3 day streak!</b><small>Keep your momentum going.</small></div></div><div className="profile-mini"><div className="avatar">{initials}</div><div className="profile-mini-text"><b>{studentName}</b><small>Free learner</small></div><Settings size={17} className="muted"/></div></div></aside></> }
function Topbar({onMenu}) { return <header className="topbar"><button className="icon-btn menu-btn" onClick={onMenu}><Menu/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>Overview</b></div><div className="top-actions"><span className="status-dot"/> <span className="online-text">AI tutor online</span><div className="avatar">S</div></div></header> }
function Layout({children,studentName}) { const [open,setOpen]=useState(false); return <div className="app-shell"><Sidebar open={open} onClose={()=>setOpen(false)} studentName={studentName}/><main className="main-area"><Topbar onMenu={()=>setOpen(true)}/><div className="page-wrap">{children}</div></main></div> }
function Stat({icon,label,value,detail,kind='purple'}) { const Icon=icon; return <div className="stat-card"><div className={`stat-icon ${kind}`}><Icon size={20}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div> }
function Dashboard(){const navigate=useNavigate();const [done,setDone]=useState(Number(localStorage.getItem('lessonsDone')||2));return <><section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR LEARNING SPACE</div><h1>Welcome back, <span>Student!</span> 👋</h1><p>Every expert was once a beginner. Ready to write something amazing?</p></div><button className="btn-primary" onClick={()=>navigate('/tutor')}><Sparkles size={17}/> Open AI Tutor</button></section><section className="stats-grid"><Stat icon={Code2} label="Coding sessions" value="18" detail="↑ 4 this week"/><Stat icon={Trophy} label="Problems solved" value="32" detail="You're doing great!" kind="pink"/><Stat icon={Flame} label="Learning streak" value="3 days" detail="Personal best: 7 days" kind="orange"/><Stat icon={ChartNoAxesCombined} label="Learning progress" value={`${Math.min(done*12,100)}%`} detail="Keep moving forward" kind="green"/></section><section className="dashboard-grid"><div className="panel progress-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2>Learning progress</h2></div><span className="tag">This month</span></div><div className="progress-overview"><div className="progress-ring"><div><b>{Math.min(done*12,100)}%</b><small>completed</small></div></div><div className="progress-legend"><div><i className="dot purple-dot"/> <span>Lessons completed</span><b>{done}</b></div><div><i className="dot pink-dot"/> <span>In progress</span><b>4</b></div><div><i className="dot pale-dot"/> <span>Coming up</span><b>8</b></div></div></div><div className="weekly-bars"><span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>{[35,65,45,85,55,95,25].map((n,i)=><div className="bar-track" key={i}><i style={{height:`${n}%`}}/></div>)}</div></div><div className="panel challenge-panel"><div className="challenge-glow"><div className="challenge-icon"><Zap size={24}/></div><span className="tag tag-white">DAILY CHALLENGE</span><h2>Think like a programmer.</h2><p>Solve one small problem today and build a habit that lasts.</p><button className="btn-white" onClick={()=>navigate('/practice')}>Take the challenge <ChevronRight size={16}/></button></div></div></section><section className="bottom-grid"><div className="panel"><div className="panel-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Continue learning</h2></div><button className="text-btn" onClick={()=>navigate('/learn')}>View all <ChevronRight size={15}/></button></div><div className="lesson-list">{lessons.slice(0,3).map((x,i)=><div className="lesson-row" key={x}><div className={`lesson-icon lesson-${i}`}><Code2 size={19}/></div><div className="lesson-info"><b>{x}</b><small>{i===0?'8 lessons · Beginner':i===1?'5 lessons · Beginner':'6 lessons · Beginner'}</small></div><div className="lesson-progress"><div><i style={{width:`${[70,35,0][i]}%`}}/></div><small>{[70,35,0][i]}%</small></div><button className="round-arrow" onClick={()=>navigate('/learn')}><ChevronRight size={17}/></button></div>)}</div></div><div className="panel recommendation"><div className="panel-heading"><div><span className="eyebrow">MADE FOR YOU</span><h2>Quick tip</h2></div><Lightbulb className="tip-bulb"/></div><p className="tip-quote">“Don't just read code. Predict what it will do, run it, and compare your result.”</p><button className="text-btn" onClick={()=>navigate('/tutor')}>Try it with AI Tutor <ChevronRight size={15}/></button></div></section></>}
function Learn(){const [filter,setFilter]=useState('All');const topics=[['Python Fundamentals','Learn variables, data types, input and output.','Beginner','8 lessons','python'],['Java Programming','Understand classes, objects and core syntax.','Beginner','10 lessons','java'],['C Programming','Build a strong foundation in structured programming.','Beginner','9 lessons','c'],['Data Structures & Algorithms','Explore arrays, stacks, queues and searching.','Intermediate','12 lessons','dsa'],['Object-Oriented Programming','Learn encapsulation, inheritance and polymorphism.','Intermediate','7 lessons','oop'],['Web Development Basics','Create your first responsive web page.','Beginner','11 lessons','web']];return <><div className="page-title"><div className="eyebrow">LEARN AT YOUR PACE</div><h1>Explore <span>programming</span></h1><p>Clear explanations, bite-sized lessons, and practice that makes concepts stick.</p></div><div className="filter-row">{['All','Beginner','Intermediate'].map(f=><button className={`filter-chip ${filter===f?'selected':''}`} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><div className="topic-grid">{topics.filter(t=>filter==='All'||t[2]===filter).map((t,i)=><article className="topic-card" key={t[0]}><div className={`topic-art art-${i}`}><Code2 size={28}/><span>{t[4].toUpperCase()}</span></div><div className="topic-meta"><span className="tag">{t[2]}</span><small>{t[3]}</small></div><h3>{t[0]}</h3><p>{t[1]}</p><button className="btn-outline full-btn" onClick={()=>alert(`${t[0]} lesson path opened in demo mode.`)}>Start learning <ChevronRight size={16}/></button></article>)}</div></>}

const PRACTICE_QUESTIONS = {
  Beginner: {
    title: 'Add two numbers',
    description: 'Write a Python program that reads two numbers and prints their sum.',
    sampleInput: '4 6',
    sampleOutput: '10',
    tests: [
      { input: '4 6\n', expected: '10' },
      { input: '10 -3\n', expected: '7' },
      { input: '-2 -5\n', expected: '-7' },
    ],
    xp: 70,
  },
  Intermediate: {
    title: 'Find the largest number',
    description: 'Read an integer N, then read N numbers and print the largest number.',
    sampleInput: '5\n3 9 2 7 4',
    sampleOutput: '9',
    tests: [
      { input: '5\n3 9 2 7 4\n', expected: '9' },
      { input: '4\n-5 -2 -9 -1\n', expected: '-1' },
      { input: '1\n42\n', expected: '42' },
    ],
    xp: 120,
  },
  Advanced: {
    title: 'Check whether a number is prime',
    description: 'Read an integer and print "Prime" if it is prime; otherwise print "Not prime".',
    sampleInput: '7',
    sampleOutput: 'Prime',
    tests: [
      { input: '7\n', expected: 'Prime' },
      { input: '1\n', expected: 'Not prime' },
      { input: '20\n', expected: 'Not prime' },
      { input: '2\n', expected: 'Prime' },
    ],
    xp: 180,
  },
};

function runPracticePython(code, tests, onProgress) {
  return new Promise((resolve, reject) => {
    const workerSource = String.raw`
      let pyodidePromise;
      async function getRuntime() {
        if (!pyodidePromise) {
          importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
          pyodidePromise = loadPyodide();
        }
        return pyodidePromise;
      }
      self.onmessage = async (event) => {
        const { code, tests } = event.data;
        try {
          const pyodide = await getRuntime();
          self.postMessage({ type: 'ready' });
          const results = [];
          for (let index = 0; index < tests.length; index += 1) {
            const test = tests[index];
            try {
              pyodide.globals.set('student_code', code);
              pyodide.globals.set('stdin_data', test.input);
              const runner = [
                'import sys, io, contextlib',
                'sys.stdin = io.StringIO(stdin_data)',
                'captured = io.StringIO()',
                'with contextlib.redirect_stdout(captured):',
                "    exec(compile(student_code, '<student>', 'exec'), {})",
                'captured.getvalue().strip()'
              ].join('\n');
              const result = await pyodide.runPythonAsync(runner);
              const actual = String(result);
              if (result && typeof result.destroy === 'function') result.destroy();
              const normalize = (value) => String(value).trim().replace(/\s+/g, ' ');
              const passed = normalize(actual) === normalize(test.expected);
              results.push({ index, passed, actual, expected: test.expected });
            } catch (error) {
              results.push({ index, passed: false, error: String(error), expected: test.expected });
            }
            self.postMessage({ type: 'case', result: results[results.length - 1] });
          }
          self.postMessage({ type: 'done', results });
        } catch (error) {
          self.postMessage({ type: 'fatal', error: String(error) });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'text/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      callback(value);
    };
    const timeout = setTimeout(() => {
      finish(reject, new Error('The Python runner took too long to load or execute. Check your internet connection and try again.'));
    }, 90000);
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === 'ready') onProgress?.('Python ready. Running test cases...');
      if (data.type === 'case') onProgress?.(`Checked test ${data.result.index + 1} of ${tests.length}...`);
      if (data.type === 'done') finish(resolve, data.results);
      if (data.type === 'fatal') finish(reject, new Error(data.error));
    };
    worker.onerror = (event) => finish(reject, new Error(event.message || 'Could not start the Python runner.'));
    worker.postMessage({ code, tests });
  });
}

function Practice() {
  const [level, setLevel] = useState('Beginner');
  const [answer, setAnswer] = useState('');
  const [checking, setChecking] = useState(false);
  const [status, setStatus] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('codebuddyPracticeProgress') || '{"completed":[],"xp":0}');
    } catch {
      return { completed: [], xp: 0 };
    }
  });
  const question = PRACTICE_QUESTIONS[level];
  const completedCount = progress.completed.length;

  const changeLevel = (nextLevel) => {
    setLevel(nextLevel);
    setAnswer('');
    setFeedback(null);
    setStatus('');
  };

  const checkAnswer = async () => {
    if (!answer.trim()) {
      setFeedback({ kind: 'warning', title: 'Answer required', message: 'Write your complete Python solution before checking it.' });
      return;
    }
    setChecking(true);
    setFeedback(null);
    setStatus('Loading Python runtime...');
    try {
      const results = await runPracticePython(answer, question.tests, setStatus);
      const passed = results.filter((item) => item.passed).length;
      const allPassed = passed === question.tests.length;
      const alreadyCompleted = progress.completed.includes(level);
      let nextProgress = progress;

      if (allPassed && !alreadyCompleted) {
        nextProgress = {
          completed: [...progress.completed, level],
          xp: progress.xp + question.xp,
        };
        setProgress(nextProgress);
        localStorage.setItem('codebuddyPracticeProgress', JSON.stringify(nextProgress));
      }

      setFeedback({
        kind: allPassed ? 'success' : 'error',
        title: allPassed ? 'Correct! All tests passed 🎉' : `${passed} of ${question.tests.length} tests passed`,
        message: allPassed
          ? (alreadyCompleted
              ? 'Great work! You have already earned XP for this challenge.'
              : `Excellent solution! You earned ${question.xp} XP.`)
          : 'Your program did not pass every test. Check the expected and actual outputs below, then try again.',
        results,
      });
      setStatus(allPassed ? 'All tests passed' : 'Some tests failed');
    } catch (error) {
      setFeedback({ kind: 'warning', title: 'Could not check your solution', message: error.message });
      setStatus('Runner unavailable');
    } finally {
      setChecking(false);
    }
  };

  return <>
    <div className="page-title"><div className="eyebrow">PRACTICE MAKES PROGRESS</div><h1>Sharpen your <span>coding skills</span></h1><p>Small challenges. Big progress. Learn by doing.</p></div>
    <div className="filter-row">{['Beginner','Intermediate','Advanced'].map(x=><button className={`filter-chip ${level===x?'selected':''}`} onClick={()=>changeLevel(x)} key={x}>{x}</button>)}</div>
    <div className="practice-layout">
      <div className="panel exercise-card">
        <div className="exercise-top"><span className="tag">{level}</span><span className="muted">Question 01 / 01</span></div>
        <h2>{question.title}</h2>
        <p>{question.description}</p>
        <div className="sample-box"><b>Example input</b><code>{question.sampleInput}</code><b>Expected output</b><code>{question.sampleOutput}</code></div>
        <label className="field-label" htmlFor="practice-answer">Your Python solution</label>
        <textarea id="practice-answer" className="answer-area" value={answer} onChange={e=>{setAnswer(e.target.value);setFeedback(null)}} placeholder="Write your complete Python code here..." spellCheck="false"/>
        <div className="practice-hint">Your code will run against multiple test cases. Use input() to read the sample input.</div>
        <button className="btn-primary" onClick={checkAnswer} disabled={checking || !answer.trim()}>
          {checking ? 'Checking...' : 'Check my solution'} <Sparkles size={16}/>
        </button>
        {checking && <div className="practice-progress">{status || 'Preparing Python runner...'}</div>}
        {feedback && <div className={`practice-feedback ${feedback.kind}`}>
          <div className="practice-feedback-title">{feedback.title}</div>
          <p>{feedback.message}</p>
          {feedback.results && <div className="practice-test-list">{feedback.results.map((result) => <div className="practice-test-row" key={result.index}>
            <span className={result.passed ? 'test-pass' : 'test-fail'}>{result.passed ? '✓' : '✕'} Test {result.index + 1}</span>
            {result.error
              ? <code>{result.error}</code>
              : <span>Expected: <code>{result.expected}</code> · Got: <code>{result.actual || '(no output)'}</code></span>}
          </div>)}</div>}
        </div>}
      </div>
      <aside className="panel practice-side">
        <div className="challenge-icon"><Trophy size={22}/></div>
        <h3>Your practice stats</h3>
        <div className="side-stat"><span>Challenges completed</span><b>{completedCount}</b></div>
        <div className="side-stat"><span>Current score</span><b>{progress.xp} XP</b></div>
        <div className="side-stat"><span>Best streak</span><b>Keep practising</b></div>
        <div className="achievement"><span>🏅</span><div><b>{completedCount >= 3 ? 'Code Champion' : 'Curious Coder'}</b><small>{completedCount >= 3 ? 'Completed all difficulty levels' : `Complete ${Math.max(0, 3-completedCount)} more levels`}</small></div></div>
      </aside>
    </div>
  </>;
}

function runPlaygroundCode(language, code, stdin) {
  return new Promise((resolve, reject) => {
    const workerSource = language === 'python' ? String.raw`
      let runtimePromise;
      async function getRuntime() {
        if (!runtimePromise) {
          importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
          runtimePromise = loadPyodide();
        }
        return runtimePromise;
      }
      self.onmessage = async ({ data }) => {
        try {
          const pyodide = await getRuntime();
          pyodide.globals.set('student_code', data.code);
          pyodide.globals.set('stdin_data', data.stdin);
          const runner = [
            'import sys, io, contextlib, traceback',
            'sys.stdin = io.StringIO(stdin_data)',
            'captured = io.StringIO()',
            'try:',
            '    with contextlib.redirect_stdout(captured), contextlib.redirect_stderr(captured):',
            "        exec(compile(student_code, '<playground>', 'exec'), {'__name__': '__main__'})",
            'except Exception:',
            '    traceback.print_exc(file=captured)',
            'captured.getvalue()'
          ].join('\n');
          const result = await pyodide.runPythonAsync(runner);
          self.postMessage({ type: 'done', output: String(result ?? '') });
          if (result && typeof result.destroy === 'function') result.destroy();
        } catch (error) {
          self.postMessage({ type: 'error', error: String(error) });
        }
      };
    ` : String.raw`
      self.onmessage = ({ data }) => {
        const output = [];
        const lines = String(data.stdin || '').split(/\r?\n/);
        const write = (...values) => output.push(values.map(value => {
          if (typeof value === 'string') return value;
          try { return JSON.stringify(value); } catch { return String(value); }
        }).join(' '));
        const input = (promptText = '') => {
          if (promptText) output.push(String(promptText));
          return lines.length ? lines.shift() : '';
        };
        const safeConsole = {
          log: write, info: write, warn: write, error: write,
          table: (value) => write(value)
        };
        try {
          const run = new Function('console', 'input', 'print', '"use strict";\n' + data.code);
          run(safeConsole, input, (...args) => write(...args));
          self.postMessage({ type: 'done', output: output.join('\n') });
        } catch (error) {
          self.postMessage({ type: 'error', error: error && error.stack ? error.stack : String(error) });
        }
      };
    `;
    const blob = new Blob([workerSource], { type: 'text/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      worker.terminate();
      URL.revokeObjectURL(workerUrl);
      callback(value);
    };
    const timeout = setTimeout(() => {
      finish(reject, new Error('Execution stopped: your program exceeded the 10-second time limit.'));
    }, language === 'python' ? 90000 : 10000);
    worker.onmessage = ({ data }) => {
      if (data.type === 'done') finish(resolve, data.output);
      if (data.type === 'error') finish(reject, new Error(data.error));
    };
    worker.onerror = (event) => finish(reject, new Error(event.message || 'The code runner could not start.'));
    worker.postMessage({ code, stdin });
  });
}

function Playground() {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('name = input("What is your name? ")\nprint(f"Hello, {name}!")');
  const [stdin, setStdin] = useState('Student');
  const [output, setOutput] = useState('Run your program to see the output here.');
  const [status, setStatus] = useState('Ready');
  const [running, setRunning] = useState(false);

  const runCode = async () => {
    if (!code.trim()) {
      setOutput('Please write some code before running.');
      setStatus('No code');
      return;
    }
    setRunning(true);
    setStatus(language === 'python' ? 'Loading Python runtime...' : 'Running JavaScript...');
    setOutput('');
    try {
      const result = await runPlaygroundCode(language, code, stdin);
      setOutput(result || '(Program finished with no output.)');
      setStatus('Finished');
    } catch (error) {
      setOutput(error.message || 'An unexpected execution error occurred.');
      setStatus('Error');
    } finally {
      setRunning(false);
    }
  };

  const clearEditor = () => {
    setCode('');
    setOutput('Editor cleared. Write a program and press Run.');
    setStatus('Ready');
  };

  const resetEditor = () => {
    setLanguage('python');
    setCode('name = input("What is your name? ")\nprint(f"Hello, {name}!")');
    setStdin('Student');
    setOutput('Run your program to see the output here.');
    setStatus('Ready');
  };

  return <>
    <div className="page-title">
      <div className="eyebrow">YOUR CREATIVE SPACE</div>
      <h1>Code <span>playground</span></h1>
      <p>Experiment, explore, and get comfortable writing code.</p>
    </div>
    <div className="panel playground">
      <div className="editor-toolbar">
        <div className="editor-file"><span className="file-dot"/> main.{language === 'javascript' ? 'js' : 'py'}</div>
        <select value={language} onChange={event => {
          const next = event.target.value;
          setLanguage(next);
          setCode(next === 'javascript'
            ? 'const name = input("What is your name? ");\nconsole.log(`Hello, ${name}!`);'
            : 'name = input("What is your name? ")\nprint(f"Hello, {name}!")');
          setOutput('Run your program to see the output here.');
          setStatus('Ready');
        }}>
          <option value="python">Python</option>
          <option value="javascript">JavaScript</option>
          <option value="java" disabled>Java (sandbox required)</option>
          <option value="cpp" disabled>C++ (sandbox required)</option>
          <option value="c" disabled>C (sandbox required)</option>
        </select>
        <button className="btn-primary run-btn" onClick={runCode} disabled={running}>
          <Play size={15}/> {running ? 'Running...' : 'Run'}
        </button>
        <button className="btn-outline" onClick={clearEditor} disabled={running}>Clear</button>
        <button className="btn-outline" onClick={resetEditor} disabled={running}>Reset</button>
      </div>
      <textarea
        className="play-code"
        spellCheck="false"
        value={code}
        onChange={event => { setCode(event.target.value); setStatus('Ready'); }}
        placeholder="Write your code here..."
        aria-label="Code editor"
      />
      <div style={{ padding: '12px 16px', borderTop: '1px solid #eee8f7' }}>
        <label htmlFor="playground-stdin" style={{ display: 'block', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
          PROGRAM INPUT (one value per line)
        </label>
        <textarea
          id="playground-stdin"
          value={stdin}
          onChange={event => setStdin(event.target.value)}
          placeholder="Enter input for input() here..."
          rows={2}
          style={{ width: '100%', resize: 'vertical', padding: 10, border: '1px solid #e8e0f2', borderRadius: 8, fontFamily: 'monospace' }}
        />
      </div>
      <div className="console-head"><Terminal size={16}/> OUTPUT CONSOLE <span style={{ marginLeft: 'auto', fontWeight: 500 }}>{running ? 'Running' : status}</span></div>
      <pre className="console-output" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', minHeight: 72 }}>{running ? 'Executing your program...' : output}</pre>
      <div className="demo-note">
        Python runs with Pyodide and JavaScript runs in a Web Worker. Java, C and C++ need a hosted compiler service and are currently disabled.
      </div>
    </div>
  </>;
}
function Profile({studentName,onSaveName}){
  const [editing,setEditing]=useState(false);
  const [draftName,setDraftName]=useState(studentName);
  const [error,setError]=useState('');
  useEffect(()=>{setDraftName(studentName)},[studentName]);
  const initials=(studentName.trim()[0]||'S').toUpperCase();
  function saveProfile(event){
    event.preventDefault();
    const cleanName=draftName.trim();
    if(!cleanName){setError('Please enter your name.');return;}
    onSaveName(cleanName);
    setEditing(false);
    setError('');
  }
  return <>
    <div className="page-title"><div className="eyebrow">YOUR CODING IDENTITY</div><h1>{studentName} <span>profile</span></h1><p>Celebrate your progress and see how far you've come.</p></div>
    <div className="panel profile-card"><div className="profile-cover"/><div className="profile-details"><div className="avatar avatar-large">{initials}</div><div><h2>{studentName}</h2><p>Curious learner · Joined recently</p></div><button className="btn-outline edit-btn" onClick={()=>{setDraftName(studentName);setError('');setEditing(true)}}>Edit profile</button></div><div className="profile-stat-row"><div><b>18</b><small>Coding sessions</small></div><div><b>32</b><small>Problems solved</small></div><div><b>3 days</b><small>Current streak</small></div></div></div>
    <div className="panel achievements-panel"><h2>Achievements</h2><div className="badge-grid"><div>🌱<b>First Steps</b><small>Started learning</small></div><div>⚡<b>Quick Learner</b><small>Finished 5 lessons</small></div><div>🏆<b>Problem Solver</b><small>Solved 10 problems</small></div></div></div>
    {editing&&<div className="profile-modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setEditing(false)}}><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title"><div className="profile-modal-head"><div><span className="eyebrow">YOUR CODING IDENTITY</span><h2 id="edit-profile-title">Edit profile</h2></div><button className="icon-btn" aria-label="Close" onClick={()=>setEditing(false)}><X size={19}/></button></div><form onSubmit={saveProfile}><label htmlFor="profile-name">Student name</label><input id="profile-name" className="input profile-name-input" autoFocus maxLength={40} value={draftName} onChange={event=>{setDraftName(event.target.value);setError('')}} placeholder="Enter your name"/>{error&&<p className="profile-form-error">{error}</p>}<div className="profile-modal-actions"><button type="button" className="btn-outline" onClick={()=>setEditing(false)}>Cancel</button><button type="submit" className="btn-primary">Save Changes</button></div></form></section></div>}
  </>;
}
function Auth(){const [mode,setMode]=useState('login');const [email,setEmail]=useState('');const [name,setName]=useState('');const [message,setMessage]=useState('');return <div className="auth-screen"><div className="auth-card"><div className="brand auth-brand"><div className="brand-mark"><Code2/></div><span>code<span className="brand-accent">buddy</span></span></div><div className="eyebrow">YOUR CODING JOURNEY STARTS HERE</div><h1>{mode==='login'?'Welcome back':mode==='register'?'Create your account':'Reset your password'}</h1><p>{mode==='login'?'Sign in to continue learning with your AI tutor.':'A little progress every day adds up.'}</p>{mode==='register'&&<input className="input" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>}<input className="input" type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>{mode!=='forgot'&&<input className="input" type="password" placeholder="Password"/>}<button className="btn-primary auth-submit" onClick={()=>{if(!email.includes('@')){setMessage('Please enter a valid email address.');return}localStorage.setItem('studentEmail',email);if(name)localStorage.setItem('studentName',name);setMessage(mode==='forgot'?'Demo mode: password reset would be sent by your auth provider.':'Demo sign-in successful! Your dashboard is ready.')}}>{mode==='login'?'Sign in':mode==='register'?'Create account':'Send reset link'}</button>{message&&<div className="inline-feedback">{message}</div>}<div className="auth-links"><button onClick={()=>setMode(mode==='forgot'?'login':'forgot')}>{mode==='forgot'?'Back to sign in':'Forgot password?'}</button><span>·</span><button onClick={()=>setMode(mode==='register'?'login':'register')}>{mode==='register'?'Sign in':'Create account'}</button></div><small className="demo-label">DEMO AUTHENTICATION · CONNECT FIREBASE AUTH FOR PRODUCTION</small></div></div>}
export default function App(){const [authenticated,setAuthenticated]=useState(true);const [studentName,setStudentName]=useState(()=>localStorage.getItem('studentName')||'Student');useEffect(()=>{document.title='CodeBuddy — AI Code Tutor'},[]);function saveStudentName(name){localStorage.setItem('studentName',name);setStudentName(name)}if(!authenticated)return <Auth/>;return <Layout studentName={studentName}><Routes><Route path="/" element={<Dashboard/>}/><Route path="/dashboard" element={<Dashboard/>}/><Route path="/tutor" element={<Tutor/>}/><Route path="/learn" element={<Learn/>}/><Route path="/practice" element={<Practice/>}/><Route path="/playground" element={<Playground/>}/><Route path="/profile" element={<Profile studentName={studentName} onSaveName={saveStudentName}/>}/><Route path="/login" element={<Auth/>}/><Route path="*" element={<Dashboard/>}/></Routes><footer className="footer">Made for curious minds <span>♥</span> · CodeBuddy AI Tutor</footer></Layout>}
