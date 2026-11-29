import React, { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import {
  Sparkles, Bug, BookOpen, WandSparkles, Send, Play, RotateCcw,
  Bot, UserRound, Lightbulb, Terminal, LoaderCircle, Trash2
} from 'lucide-react';
import { tutorRequest } from '../lib/api';
import { recordActivity } from '../lib/progress';

const starters = {
  python: 'def add_numbers(a, b):\n    result = a + b\n    return result\n\nprint(add_numbers(5, 3))',
  java: 'public class Main {\n    public static void main(String[] args) {\n        int a = 5;\n        int b = 3;\n        System.out.println(a + b);\n    }\n}',
  javascript: 'const addNumbers = (a, b) => a + b;\nconsole.log(addNumbers(5, 3));',
  c: '#include <stdio.h>\nint main() {\n    int a = 5, b = 3;\n    printf("%d\n", a + b);\n    return 0;\n}',
  cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    int a = 5, b = 3;\n    cout << a + b << endl;\n    return 0;\n}',
  html: '<h1>Hello, CodeBuddy!</h1>\n<p>My first HTML preview.</p>',
  css: 'body {\n  font-family: Arial, sans-serif;\n  background: #f1eafe;\n  color: #4b2389;\n  padding: 24px;\n}\nh1 { color: #7044cf; }'
};

const PYODIDE_VERSION = '0.27.7';

function makePythonWorker() {
  const source = String.raw`
    let pyodidePromise;
    async function getPyodide() {
      if (!pyodidePromise) {
        importScripts('https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/pyodide.js');
        pyodidePromise = loadPyodide();
      }
      return pyodidePromise;
    }
    self.onmessage = async (event) => {
      const { id, code } = event.data || {};
      let output = '';
      try {
        const pyodide = await getPyodide();
        self.postMessage({ id, phase: 'ready' });
        pyodide.setStdout({ batched: (text) => { output += text + '\n'; } });
        pyodide.setStderr({ batched: (text) => { output += text + '\n'; } });
        await pyodide.runPythonAsync(code);
        self.postMessage({ id, ok: true, output: output.trimEnd() || '(Program finished with no output.)' });
      } catch (error) {
        self.postMessage({ id, ok: false, output: output + String(error) });
      }
    };
  `;
  const blob = new Blob([source], { type: 'text/javascript' });
  const url = URL.createObjectURL(blob);
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  return worker;
}

function makeJavascriptPreview(code, token) {
  const safeCode = JSON.stringify(code).replace(/</g, '\\u003c');
  return `<!doctype html><html><head><meta charset="utf-8">
    <style>body{font:14px Arial,sans-serif;padding:16px;color:#302a45}#preview-error{color:#b42318;white-space:pre-wrap}</style>
    </head><body><div id="preview-root"></div><pre id="preview-error"></pre>
    <script>
      (function() {
        const token = ${JSON.stringify(token)};
        const userCode = ${safeCode};
        const lines = [];
        const send = () => parent.postMessage({__codebuddy:true, token, output:lines.join('\n')}, '*');
        const format = (value) => {
          if (typeof value === 'string') return value;
          try { return JSON.stringify(value); } catch (_) { return String(value); }
        };
        ['log','info','warn','error'].forEach((kind) => {
          console[kind] = (...args) => { lines.push(args.map(format).join(' ')); send(); };
        });
        window.onerror = (message, source, line, column, error) => {
          lines.push('Error: ' + (error && error.stack ? error.stack : message));
          send();
        };
        try {
          new Function(userCode)();
          if (!lines.length) lines.push('(Program finished with no console output.)');
          send();
        } catch (error) {
          lines.push(String(error && error.stack ? error.stack : error));
          send();
        }
      })();
    <\\/script></body></html>`;
}


function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function inlineMarkdown(value) {
  return escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^\*])\*([^*]+)\*/g, '$1<em>$2</em>');
}

function renderMarkdown(content) {
  const lines = String(content || '').replace(/\r\n/g, '\n').split('\n');
  const html = [];
  let paragraph = [];
  let list = [];
  let listType = '';
  let code = [];
  let inCode = false;
  let codeLanguage = '';

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${paragraph.map(inlineMarkdown).join('<br/>')}</p>`);
      paragraph = [];
    }
  };
  const flushList = () => {
    if (list.length) {
      const tag = listType === 'ol' ? 'ol' : 'ul';
      html.push(`<${tag}>${list.map(item => `<li>${inlineMarkdown(item)}</li>`).join('')}</${tag}>`);
      list = [];
      listType = '';
    }
  };

  for (const line of lines) {
    const fence = line.match(/^\s*```([\w+-]*)\s*$/);
    if (fence) {
      if (!inCode) {
        flushParagraph(); flushList();
        inCode = true;
        codeLanguage = fence[1] || 'text';
        code = [];
      } else {
        html.push(`<pre class="ai-code-block"><div class="ai-code-language">${escapeHtml(codeLanguage)}</div><code>${escapeHtml(code.join('\n'))}</code></pre>`);
        inCode = false;
      }
      continue;
    }
    if (inCode) { code.push(line); continue; }

    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    const bullet = line.match(/^\s*[-*•]\s+(.+)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.+)$/);
    if (!line.trim()) { flushParagraph(); flushList(); continue; }
    if (heading) {
      flushParagraph(); flushList();
      const level = Math.min(heading[1].length + 1, 5);
      html.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
    } else if (bullet || numbered) {
      flushParagraph();
      const nextType = numbered ? 'ol' : 'ul';
      if (listType && listType !== nextType) flushList();
      listType = nextType;
      list.push((bullet || numbered)[1]);
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  if (inCode) {
    html.push(`<pre class="ai-code-block"><div class="ai-code-language">${escapeHtml(codeLanguage)}</div><code>${escapeHtml(code.join('\n'))}</code></pre>`);
  }
  flushParagraph(); flushList();
  return html.join('');
}

export default function Tutor() {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(starters.python);
  const [task, setTask] = useState('Explain this code step by step in simple English.');
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: 'Hi! I’m your AI coding tutor. 👋\n\nPaste your code, choose what you need help with, and we’ll work through it together. No question is too small!'
  }]);
  const [busy, setBusy] = useState(false);
  const [running, setRunning] = useState(false);
  const [output, setOutput] = useState('Run your code to see output here.');
  const [mode, setMode] = useState('Explain');
  const [preview, setPreview] = useState('');
  const [runStatus, setRunStatus] = useState('Ready to code');
  const workerRef = useRef(null);
  const runIdRef = useRef(0);
  const timeoutRef = useRef(null);
  const frameTokenRef = useRef('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    const receiveMessage = (event) => {
      const data = event.data;
      if (data && data.__codebuddy && data.token === frameTokenRef.current) {
        setOutput(data.output || '(No console output.)');
        setRunning(false);
        setRunStatus('Finished');
      }
    };
    window.addEventListener('message', receiveMessage);
    return () => {
      window.removeEventListener('message', receiveMessage);
      if (workerRef.current) workerRef.current.terminate();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, busy]);

  const submit = async (prompt = task) => {
    if (busy || !prompt.trim()) return;
    recordActivity(true);
    const history = messages
      .slice(1) // omit the static welcome message; Gemini history should begin with a user turn
      .filter((message) => message.role === 'user' || message.role === 'assistant')
      .slice(-16)
      .map(({ role, content }) => ({ role, content }));
    setBusy(true);
    setMessages((m) => [...m, { role: 'user', content: prompt }]);
    try {
      const data = await tutorRequest({ language, code, task: prompt, mode, history });
      setMessages((m) => [...m, {
        role: 'assistant',
        content: data.response,
        source: data.mode === 'demo' ? 'Demo response' : 'AI response'
      }]);
    } catch (e) {
      setMessages((m) => [...m, {
        role: 'assistant',
        content: `I couldn't reach the tutor service. ${e.message}\n\nPlease try again.`
      }]);
    } finally {
      setBusy(false);
      setTask('');
    }
  };

  const runCode = async () => {
    if (running) return;
    recordActivity(true);
    setPreview('');
    setOutput('Starting code runner...');
    setRunning(true);
    setRunStatus('Running');

    if (language === 'python') {
      try {
        if (!workerRef.current) {
          workerRef.current = makePythonWorker();
        }
        const worker = workerRef.current;
        const id = ++runIdRef.current;
        worker.onmessage = (event) => {
          if (event.data.id !== id) return;
          if (event.data.phase === 'ready') {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setRunStatus('Running code');
            timeoutRef.current = setTimeout(() => {
              worker.terminate();
              workerRef.current = null;
              setOutput('Execution stopped: your Python program exceeded the 15-second execution limit.');
              setRunning(false);
              setRunStatus('Timed out');
            }, 15000);
            return;
          }
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          setOutput(event.data.output || '(No output.)');
          setRunning(false);
          setRunStatus(event.data.ok ? 'Finished' : 'Error');
        };
        worker.onerror = (event) => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          setOutput(`Python runner error: ${event.message || 'Unable to start Pyodide.'}`);
          setRunning(false);
          setRunStatus('Error');
        };
        setRunStatus('Loading Python runtime');
        timeoutRef.current = setTimeout(() => {
          worker.terminate();
          workerRef.current = null;
          setOutput('Python could not finish loading within 90 seconds. Check your internet connection and try again.');
          setRunning(false);
          setRunStatus('Runtime load timed out');
        }, 90000);
        worker.postMessage({ id, code });
      } catch (error) {
        setOutput(`Could not start the Python runner: ${error.message}`);
        setRunning(false);
        setRunStatus('Error');
      }
      return;
    }

    if (language === 'javascript') {
      const token = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      frameTokenRef.current = token;
      setPreview(makeJavascriptPreview(code, token));
      setOutput('Running JavaScript in a sandboxed preview...');
      return;
    }

    if (language === 'html') {
      setPreview(`<!doctype html><html><head><meta charset="utf-8"></head><body>${code}</body></html>`);
      setOutput('HTML preview rendered below. HTML does not produce console output by itself.');
      setRunning(false);
      setRunStatus('Preview ready');
      return;
    }

    if (language === 'css') {
      setPreview(`<!doctype html><html><head><meta charset="utf-8"><style>${code}</style></head><body><h1>CodeBuddy CSS Preview</h1><p>This sample content lets you see your CSS styles.</p><button>Sample button</button></body></html>`);
      setOutput('CSS preview rendered below.');
      setRunning(false);
      setRunStatus('Preview ready');
      return;
    }

    setOutput(`${language.toUpperCase()} execution is not enabled in this browser runner yet. Python, JavaScript, HTML and CSS are supported. Java, C and C++ need a separate secure compiler service.`);
    setRunning(false);
    setRunStatus('Not supported');
  };

  const resetCode = () => {
    setCode(starters[language] || '');
    setOutput('Code reset. Run your code to see output here.');
    setPreview('');
    setRunStatus('Ready to code');
  };

  const clearOutput = () => {
    setOutput('Console cleared.');
    setPreview('');
    setRunStatus('Ready to code');
  };

  return (
    <div className="tutor-page">
      <div className="tutor-heading">
        <div>
          <div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL CODING MENTOR</div>
          <h1>AI Code <span>Tutor</span></h1>
          <p>Let's make coding click, one line at a time.</p>
        </div>
        <span className="live-badge"><i /> AI READY</span>
      </div>

      <div className="tutor-workspace">
        <section className="editor-panel">
          <div className="workspace-toolbar">
            <div className="tab-active"><span className="file-dot" /> main.{language === 'javascript' ? 'js' : language}</div>
            <select value={language} onChange={(e) => {
              const next = e.target.value;
              setLanguage(next);
              setCode(starters[next] || '');
              setOutput('Ready. Click Run Preview to execute your code.');
              setPreview('');
              setRunStatus('Ready to code');
            }}>
              {['python', 'java', 'c', 'cpp', 'javascript', 'html', 'css'].map((item) => (
                <option key={item} value={item}>{item === 'cpp' ? 'C++' : item.toUpperCase()}</option>
              ))}
            </select>
            <button className="icon-btn" title="Reset code" onClick={resetCode}><RotateCcw size={16} /></button>
          </div>

          <div className="monaco-wrap">
            <Editor
              height="100%"
              language={language === 'cpp' ? 'cpp' : language}
              theme="vs-light"
              value={code}
              onChange={(value) => setCode(value || '')}
              options={{
                fontSize: 14,
                minimap: { enabled: false },
                padding: { top: 18 },
                scrollBeyondLastLine: false,
                wordWrap: 'on',
                roundedSelection: true,
                cursorBlinking: 'solid',
                cursorStyle: 'line',
                cursorWidth: 2,
                renderLineHighlight: 'all',
                automaticLayout: true
              }}
            />
          </div>

          <div className="editor-footer">
            <span><span className="status-dot" /> {runStatus}</span>
            <button className="run-preview" onClick={runCode} disabled={running}>
              {running ? <LoaderCircle size={14} className="run-spinner" /> : <Play size={14} />}
              {running ? 'Running...' : 'Run preview'}
            </button>
          </div>

          <div className="output-area">
            <div className="output-title">
              <Terminal size={15} /> OUTPUT <span>CONSOLE</span>
              <button className="console-clear" onClick={clearOutput} title="Clear output"><Trash2 size={13} /></button>
            </div>
            <pre>{output}</pre>
            {preview && (
              <div className="code-preview-wrap">
                <div className="code-preview-label">LIVE PREVIEW</div>
                <iframe
                  title="Code execution preview"
                  sandbox="allow-scripts"
                  srcDoc={preview}
                  className="code-preview-frame"
                />
              </div>
            )}
          </div>
        </section>

        <section className="assistant-panel">
          <div className="assistant-head">
            <div className="bot-avatar"><Bot size={20} /></div>
            <div><b>Your AI Tutor</b><small><i /> Ask me anything</small></div>
            <span className="sparkle-mini"><Sparkles size={17} /></span>
          </div>
          <div className="mode-tabs">
            {[
              ['Explain', BookOpen],
              ['Debug', Bug],
              ['Optimize', WandSparkles],
              ['Generate', Sparkles]
            ].map(([item, Icon]) => (
              <button key={item} onClick={() => {
                setMode(item);
                setTask(
                  item === 'Explain'
                    ? 'Explain this code step by step in simple English.'
                    : item === 'Debug'
                      ? 'Find bugs and explain how to fix them.'
                      : item === 'Optimize'
                        ? 'Suggest improvements to make this code cleaner and more efficient.'
                        : 'Generate a beginner-friendly solution for the problem I describe.'
                );
              }} className={mode === item ? 'chosen' : ''}>
                <Icon size={14} />{item}
              </button>
            ))}
          </div>
          <div className="chat-messages">
            {messages.map((message, index) => (
              <div className={`chat-message ${message.role}`} key={index}>
                <div className="chat-avatar">{message.role === 'assistant' ? <Bot size={16} /> : <UserRound size={16} />}</div>
                <div className="bubble">
                  <div className="bubble-label">{message.role === 'assistant' ? 'AI TUTOR' : 'YOU'}</div>
                  {message.role === 'assistant'
                    ? <div className="markdown-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }} />
                    : <p>{message.content}</p>}
                  {message.source && <small className="source-label">{message.source}</small>}
                </div>
              </div>
            ))}
            {busy && <div className="thinking"><LoaderCircle size={16} /> CodeBuddy is thinking...</div>}
            <div ref={chatEndRef} />
          </div>
          <div className="suggestion-row">
            <button onClick={() => submit('Explain the role of each line in my code.')}>Explain each line</button>
            <button onClick={() => submit('Give me a small practice question based on this code.')}>Give me a practice task</button>
          </div>
          <form className="chat-input-area" onSubmit={(event) => {
            event.preventDefault();
            if (task.trim()) submit();
          }}>
            <textarea value={task} onChange={(event) => setTask(event.target.value)} placeholder="Message CodeBuddy about anything..." rows="2" />
            <button className="send-btn" disabled={busy || !task.trim()} aria-label="Send"><Send size={17} /></button>
            <div className="input-hint"><Lightbulb size={12} /> Learning tip: Ask “why?” to understand the concept.</div>
          </form>
        </section>
      </div>
    </div>
  );
}
