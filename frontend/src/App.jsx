import React, { useEffect, useState } from 'react';
import { NavLink, Routes, Route, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, BrainCircuit, ChartNoAxesCombined, Code2, House, LogOut, Menu, Play, Settings, Sparkles, Trophy, UserRound, X, ChevronRight, Flame, Terminal, Lightbulb, Zap } from 'lucide-react';
import { motion } from 'framer-motion';
import Tutor from './pages/Tutor';
import { readProgressSnapshot, recordActivity, getStreak } from './lib/progress';

const links = [
  ['Overview','/dashboard',House],['AI Tutor','/tutor',BrainCircuit],['Learn','/learn',BookOpen],['Practice','/practice',Trophy],['Playground','/playground',Code2],['Profile','/profile',UserRound]
];
const lessons = ['Python Fundamentals','Variables & Data Types','Conditional Statements','Loops and Functions'];

function useProgressSnapshot() {
  const [snapshot, setSnapshot] = useState(readProgressSnapshot);
  useEffect(() => {
    const refresh = () => setSnapshot(readProgressSnapshot());
    window.addEventListener('codebuddy:progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('codebuddy:progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);
  return snapshot;
}


function Sidebar({open,onClose,studentName}) { const initials=(studentName.trim()[0]||"S").toUpperCase(); const snapshot=useProgressSnapshot(); const streak=getStreak(snapshot.activity); return <><div className={`mobile-scrim ${open?'show':''}`} onClick={onClose}/><aside className={`sidebar ${open?'open':''}`}><div className="brand"><div className="brand-mark"><Code2 size={22}/></div><span>code<span className="brand-accent">buddy</span></span><button className="icon-btn close-nav" onClick={onClose}><X/></button></div><div className="side-label">WORKSPACE</div><nav>{links.map(([label,path,Icon])=><NavLink key={path} to={path} onClick={onClose} className={({isActive})=>`nav-link ${isActive?'active':''}`}><Icon size={18}/><span>{label}</span>{label==='AI Tutor'&&<span className="new-pill">AI</span>}</NavLink>)}</nav><div className="sidebar-bottom"><div className="streak-card"><div className="streak-icon"><Flame size={19}/></div><div><b>{streak} day{streak===1?'':'s'} streak!</b><small>Keep your momentum going.</small></div></div><div className="profile-mini"><div className="avatar">{initials}</div><div className="profile-mini-text"><b>{studentName}</b><small>Free learner</small></div><Settings size={17} className="muted"/></div></div></aside></> }
function Topbar({onMenu,studentName}) { const initials=(studentName.trim()[0]||"S").toUpperCase(); return <header className="topbar"><button className="icon-btn menu-btn" onClick={onMenu}><Menu/></button><div className="crumb">Workspace <ChevronRight size={14}/> <b>Overview</b></div><div className="top-actions"><span className="status-dot"/> <span className="online-text">AI tutor online</span><div className="avatar">{initials}</div></div></header> }
function Layout({children,studentName}) { const [open,setOpen]=useState(false); return <div className="app-shell"><Sidebar open={open} onClose={()=>setOpen(false)} studentName={studentName}/><main className="main-area"><Topbar onMenu={()=>setOpen(true)} studentName={studentName}/><div className="page-wrap">{children}</div></main></div> }
function Stat({icon,label,value,detail,kind='purple'}) { const Icon=icon; return <div className="stat-card"><div className={`stat-icon ${kind}`}><Icon size={20}/></div><div className="stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div> }
function Dashboard({studentName}) {
  const navigate=useNavigate();
  const snapshot=useProgressSnapshot();
  const totalLessons=LEARN_COURSES.reduce((sum,course)=>sum+course.lessons.length,0);
  const lessonDone=snapshot.lessons.length;
  const percent=totalLessons?Math.round(lessonDone/totalLessons*100):0;
  const practiceDone=snapshot.practice.completed?.length||0;
  const streak=getStreak(snapshot.activity);
  const weeklyLabels=['MON','TUE','WED','THU','FRI','SAT','SUN'];
  const weeklyCounts=weeklyLabels.map((_,i)=>{
    const d=new Date(); const mondayOffset=(d.getDay()+6)%7; d.setDate(d.getDate()-mondayOffset+i);
    const key=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    return snapshot.activity.includes(key)?100:8;
  });
  const continueCourses=LEARN_COURSES.slice(0,3);
  return <>
    <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14}/> YOUR LEARNING SPACE</div><h1>Welcome back, <span>{studentName}!</span> 👋</h1><p>Every expert was once a beginner. Ready to write something amazing?</p></div><button className="btn-primary" onClick={()=>navigate('/tutor')}><Sparkles size={17}/> Open AI Tutor</button></section>
    <section className="stats-grid">
      <Stat icon={Code2} label="Coding sessions" value={snapshot.sessions} detail="Your editor and tutor activity"/>
      <Stat icon={Trophy} label="Problems solved" value={practiceDone} detail={`${snapshot.practice.xp||0} XP earned`} kind="pink"/>
      <Stat icon={Flame} label="Learning streak" value={`${streak} day${streak===1?'':'s'}`} detail="Based on your activity" kind="orange"/>
      <Stat icon={ChartNoAxesCombined} label="Learning progress" value={`${percent}%`} detail={`${lessonDone} of ${totalLessons} lessons`} kind="green"/>
    </section>
    <section className="dashboard-grid"><div className="panel progress-panel"><div className="panel-heading"><div><span className="eyebrow">YOUR JOURNEY</span><h2>Learning progress</h2></div><span className="tag">All courses</span></div><div className="progress-overview"><div className="progress-ring" style={{background:`conic-gradient(#7547df 0 ${percent}%,#f1eafe ${percent}% 100%)`}}><div><b>{percent}%</b><small>completed</small></div></div><div className="progress-legend"><div><i className="dot purple-dot"/> <span>Lessons completed</span><b>{lessonDone}</b></div><div><i className="dot pink-dot"/> <span>Practice challenges</span><b>{practiceDone}</b></div><div><i className="dot pale-dot"/> <span>Lessons remaining</span><b>{Math.max(0,totalLessons-lessonDone)}</b></div></div></div><div className="weekly-bars">{weeklyLabels.map((label,i)=><span key={label}>{label}</span>)}{weeklyCounts.map((n,i)=><div className="bar-track" key={i}><i style={{height:`${n}%`}}/></div>)}</div></div><div className="panel challenge-panel"><div className="challenge-glow"><div className="challenge-icon"><Zap size={24}/></div><span className="tag tag-white">DAILY CHALLENGE</span><h2>Think like a programmer.</h2><p>Solve a practice problem today and build a habit that lasts.</p><button className="btn-white" onClick={()=>navigate('/practice')}>Go to practice <ChevronRight size={16}/></button></div></div></section>
    <section className="bottom-grid"><div className="panel"><div className="panel-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Continue learning</h2></div><button className="text-btn" onClick={()=>navigate('/learn')}>View all <ChevronRight size={15}/></button></div><div className="lesson-list">{continueCourses.map((course,i)=>{const done=course.lessons.filter((_,j)=>snapshot.lessons.includes(`${course.id}:${j}`)).length;const pct=Math.round(done/course.lessons.length*100);return <div className="lesson-row" key={course.id}><div className={`lesson-icon lesson-${i}`}><Code2 size={19}/></div><div className="lesson-info"><b>{course.name}</b><small>{course.lessons.length} lessons · {course.level}</small></div><div className="lesson-progress"><div><i style={{width:`${pct}%`}}/></div><small>{pct}%</small></div><button className="round-arrow" aria-label={`Continue ${course.name}`} onClick={()=>navigate(`/learn?course=${course.id}`)}><ChevronRight size={17}/></button></div>})}</div></div><div className="panel recommendation"><div className="panel-heading"><div><span className="eyebrow">MADE FOR YOU</span><h2>Quick tip</h2></div><Lightbulb className="tip-bulb"/></div><p className="tip-quote">“Don't just read code. Predict what it will do, run it, and compare your result.”</p><button className="text-btn" onClick={()=>navigate('/tutor')}>Try it with AI Tutor <ChevronRight size={15}/></button></div></section>
  </>;
}

const LEARN_COURSES = [
  { id:'python', name:'Python Fundamentals', level:'Beginner', description:'Learn variables, data types, input and output.', lessons:[
    {title:'Getting started with Python',duration:'5 min',intro:'Python is a beginner-friendly programming language. A Python program is a set of instructions that the computer executes from top to bottom.',sections:[['Your first program','The print() function displays information on the screen.'],['Remember','Python is case-sensitive. print and Print are different names.']],code:'print("Hello, CodeBuddy!")',output:'Hello, CodeBuddy!',task:'Change the program to print your name.'},
    {title:'Variables and data types',duration:'7 min',intro:'A variable is a named place to store information. Python decides the data type based on the value you assign.',sections:[['Common types','int stores whole numbers, float stores decimal numbers, str stores text, and bool stores True or False.'],['Example','Use type(value) when you want to inspect a value’s type.']],code:'name = "Divya"\nage = 20\nheight = 5.4\nis_student = True\n\nprint(name)\nprint(type(age))',output:'Divya\n<class \'int\'>',task:'Create a variable called city and print its value.'},
    {title:'Taking input and displaying output',duration:'6 min',intro:'The input() function reads text entered by a user. Convert the input when you need to perform calculations with numbers.',sections:[['Reading numbers','int(input()) converts entered text into a whole number.'],['Formatting output','An f-string lets you place variables inside a string using curly braces.']],code:'a = int(input("First number: "))\nb = int(input("Second number: "))\nprint(f"Sum = {a + b}")',output:'First number: 4\nSecond number: 6\nSum = 10',task:'Read two numbers and print their product.'},
    {title:'Conditions and loops',duration:'8 min',intro:'Conditions help a program make decisions. Loops repeat instructions so you do not need to write the same statement many times.',sections:[['if and else','Use if to test a condition and else to run a fallback block.'],['for loop','A for loop can visit each value in a sequence. range(1, 4) produces 1, 2, and 3.']],code:'for number in range(1, 4):\n    if number % 2 == 0:\n        print(number, "is even")\n    else:\n        print(number, "is odd")',output:'1 is odd\n2 is even\n3 is odd',task:'Write a loop that prints numbers from 1 to 5.'}
  ]},
  { id:'java', name:'Java Programming', level:'Beginner', description:'Understand classes, objects and core syntax.', lessons:[
    {title:'Introduction to Java',duration:'5 min',intro:'Java is an object-oriented programming language. Java source code is compiled into bytecode and runs on the Java Virtual Machine (JVM).',sections:[['Main method','Execution of a simple Java application starts in the main method.'],['Printing','System.out.println() prints a line of text.']],code:'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}',output:'Hello, Java!',task:'Change the message to display your name.'},
    {title:'Variables and data types',duration:'7 min',intro:'Java is statically typed. You declare a variable with its data type before using it.',sections:[['Primitive types','int, double, char and boolean are commonly used primitive types.'],['Text','String stores text and is a reference type.']],code:'int age = 20;\ndouble price = 99.5;\nchar grade = \'A\';\nString name = "Divya";\n\nSystem.out.println(name);',output:'Divya',task:'Declare an integer variable marks and print it.'},
    {title:'Classes and objects',duration:'8 min',intro:'A class is a blueprint that describes data and behavior. An object is an instance created from that class.',sections:[['Fields','Fields store the state of an object.'],['Methods','Methods define actions that an object can perform.']],code:'class Student {\n    String name = "Divya";\n    void greet() {\n        System.out.println("Hello " + name);\n    }\n}\n\nStudent s = new Student();\ns.greet();',output:'Hello Divya',task:'Add a method that prints a welcome message.'},
    {title:'Inheritance basics',duration:'8 min',intro:'Inheritance allows one class to reuse fields and methods from another class. The extends keyword creates this relationship in Java.',sections:[['Parent and child','The parent class contains shared behavior. The child class can add or customize behavior.'],['Benefit','Inheritance can reduce duplicated code when classes share a genuine relationship.']],code:'class Animal {\n    void eat() { System.out.println("Eating"); }\n}\nclass Dog extends Animal {\n    void bark() { System.out.println("Barking"); }\n}\n\nDog d = new Dog();\nd.eat();\nd.bark();',output:'Eating\nBarking',task:'Create a Cat class that extends Animal.'}
  ]},
  { id:'c', name:'C Programming', level:'Beginner', description:'Build a strong foundation in structured programming.', lessons:[
    {title:'Your first C program',duration:'5 min',intro:'C is a procedural programming language often used for system software and embedded programming.',sections:[['Header file','stdio.h provides standard input and output functions such as printf.'],['main function','Program execution begins inside main().']],code:'#include <stdio.h>\n\nint main() {\n    printf("Hello, C!");\n    return 0;\n}',output:'Hello, C!',task:'Change the program to print your name.'},
    {title:'Variables and data types',duration:'7 min',intro:'Variables store values in memory. In C, you specify the type when declaring each variable.',sections:[['Common types','int stores integers, float stores decimal values, and char stores a character.'],['Format specifiers','Use %d for int, %f for float and %c for char in printf.']],code:'#include <stdio.h>\nint main() {\n    int age = 20;\n    float score = 85.5;\n    printf("%d %.1f", age, score);\n    return 0;\n}',output:'20 85.5',task:'Declare two integer variables and print their sum.'},
    {title:'Conditions in C',duration:'6 min',intro:'Use if, else if and else to execute different blocks depending on whether a condition is true.',sections:[['Comparison operators','== checks equality, != checks inequality, and > or < compare values.'],['Blocks','Statements inside braces belong to the conditional block.']],code:'#include <stdio.h>\nint main() {\n    int n = 8;\n    if (n % 2 == 0)\n        printf("Even");\n    else\n        printf("Odd");\n    return 0;\n}',output:'Even',task:'Check whether a number is positive or negative.'},
    {title:'Loops in C',duration:'8 min',intro:'Loops repeat a block of code. C provides for, while and do-while loops.',sections:[['for loop','A for loop combines initialization, condition and update.'],['while loop','A while loop repeats as long as its condition remains true.']],code:'#include <stdio.h>\nint main() {\n    for (int i = 1; i <= 5; i++) {\n        printf("%d\\n", i);\n    }\n    return 0;\n}',output:'1\n2\n3\n4\n5',task:'Print even numbers from 2 to 10.'}
  ]},
  { id:'dsa', name:'Data Structures & Algorithms', level:'Intermediate', description:'Explore arrays, stacks, queues and searching.', lessons:[
    {title:'What are data structures?',duration:'6 min',intro:'A data structure organizes data so a program can access and update it efficiently.',sections:[['Choosing a structure','Different tasks need different ways to store and retrieve information.'],['Examples','Arrays, linked lists, stacks, queues, trees and graphs are common structures.']],code:'numbers = [10, 20, 30]\nprint(numbers[0])\nprint(len(numbers))',output:'10\n3',task:'Create an array/list of five numbers and print its length.'},
    {title:'Arrays and lists',duration:'8 min',intro:'An array stores elements in an ordered sequence. Many languages provide indexed access, often starting at index zero.',sections:[['Indexing','The first element is at index 0.'],['Traversal','A loop can visit every element in order.']],code:'values = [4, 8, 2, 9]\nfor value in values:\n    print(value)',output:'4\n8\n2\n9',task:'Find and print the largest value in a list.'},
    {title:'Stacks and queues',duration:'8 min',intro:'A stack follows Last In, First Out (LIFO). A queue follows First In, First Out (FIFO).',sections:[['Stack','Push adds an item and pop removes the most recently added item.'],['Queue','Enqueue adds an item at the rear and dequeue removes from the front.']],code:'stack = []\nstack.append("A")\nstack.append("B")\nprint(stack.pop())',output:'B',task:'Push three values onto a stack and pop one.'},
    {title:'Searching algorithms',duration:'9 min',intro:'Searching algorithms locate a target value in a collection. Linear search checks items one by one. Binary search repeatedly halves a sorted search range.',sections:[['Linear search','Works on unsorted data and may inspect every element.'],['Binary search','Requires sorted data and runs in logarithmic time.']],code:'values = [3, 7, 9, 12]\ntarget = 9\nfor i, value in enumerate(values):\n    if value == target:\n        print("Found at index", i)',output:'Found at index 2',task:'Search for a number in a list and print whether it exists.'}
  ]},
  { id:'oop', name:'Object-Oriented Programming', level:'Intermediate', description:'Learn encapsulation, inheritance and polymorphism.',lessons:[
    {title:'OOP concepts overview',duration:'6 min',intro:'Object-oriented programming organizes software around objects that combine data and behavior.',sections:[['Class and object','A class defines a structure; an object is a usable instance.'],['Four pillars','Encapsulation, abstraction, inheritance and polymorphism are core OOP concepts.']],code:'class Student:\n    def __init__(self, name):\n        self.name = name\n\ns = Student("Divya")\nprint(s.name)',output:'Divya',task:'Create a Book class with a title field.'},
    {title:'Encapsulation',duration:'7 min',intro:'Encapsulation groups data with the methods that operate on it and controls how internal state is accessed.',sections:[['Why use it?','It helps protect an object from invalid changes.'],['Python convention','A leading underscore signals that an attribute is intended for internal use.']],code:'class BankAccount:\n    def __init__(self, balance):\n        self._balance = balance\n    def deposit(self, amount):\n        if amount > 0:\n            self._balance += amount\n\na = BankAccount(100)\na.deposit(50)\nprint(a._balance)',output:'150',task:'Add a method that withdraws money only when enough balance exists.'},
    {title:'Inheritance',duration:'8 min',intro:'Inheritance lets a new class extend an existing class and reuse its behavior.',sections:[['Base class','Contains shared attributes or methods.'],['Derived class','Can add new methods or override inherited methods.']],code:'class Animal:\n    def speak(self):\n        print("Animal sound")\n\nclass Dog(Animal):\n    def speak(self):\n        print("Woof")\n\nDog().speak()',output:'Woof',task:'Create a child class that inherits a method from its parent.'},
    {title:'Polymorphism',duration:'8 min',intro:'Polymorphism means that different object types can respond to the same operation in their own way.',sections:[['One interface','The same method name can have different implementations.'],['Benefit','Code can work with different object types without hard-coding every type.']],code:'class Cat:\n    def speak(self): print("Meow")\nclass Dog:\n    def speak(self): print("Woof")\n\nfor animal in [Cat(), Dog()]:\n    animal.speak()',output:'Meow\nWoof',task:'Add a Cow class with its own speak method.'}
  ]},
  { id:'web', name:'Web Development Basics', level:'Beginner', description:'Create your first responsive web page.',lessons:[
    {title:'How websites work',duration:'5 min',intro:'A browser requests files from a web server and renders the returned HTML, CSS and JavaScript.',sections:[['HTML','Defines the structure and meaning of page content.'],['CSS and JavaScript','CSS controls appearance; JavaScript adds behavior.']],code:'<!DOCTYPE html>\n<html>\n  <body>\n    <h1>Hello, web!</h1>\n    <p>My first page.</p>\n  </body>\n</html>',output:'A page with a heading and paragraph.',task:'Add a second heading to the HTML page.'},
    {title:'HTML elements and structure',duration:'7 min',intro:'HTML uses elements represented by tags. Elements describe headings, paragraphs, links, images and page sections.',sections:[['Semantic structure','header, nav, main, section and footer describe the role of page regions.'],['Attributes','Attributes provide extra information, such as href on a link.']],code:'<main>\n  <h1>My portfolio</h1>\n  <p>Welcome to my website.</p>\n  <a href="https://example.com">Visit</a>\n</main>',output:'A main section with a heading, paragraph and link.',task:'Add an unordered list with three items.'},
    {title:'Styling with CSS',duration:'8 min',intro:'CSS controls how HTML elements look. Selectors choose elements and declarations set properties.',sections:[['Selectors','A class selector starts with a dot, such as .card.'],['Box model','Content, padding, border and margin determine element spacing.']],code:'.card {\n  background: #f3eaff;\n  padding: 20px;\n  border-radius: 12px;\n  color: #34204f;\n}',output:'A softly colored card with rounded corners and padding.',task:'Add a CSS rule to center the text.'},
    {title:'Responsive web design',duration:'8 min',intro:'Responsive design helps a page adapt to different screen sizes, from phones to desktop monitors.',sections:[['Flexible layouts','Use percentages, flexible grids and max-width instead of fixed page widths.'],['Media queries','Apply styles conditionally at selected viewport widths.']],code:'.container {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 16px;\n}\n@media (max-width: 600px) {\n  .container { grid-template-columns: 1fr; }\n}',output:'Two columns on wider screens and one column on small screens.',task:'Add a media query that reduces the heading size on mobile.'}
  ]}
];

function Learn(){
  const [searchParams,setSearchParams]=useSearchParams();
  const [filter,setFilter]=useState('All');
  const [activeCourseId,setActiveCourseId]=useState(null);
  const [activeLessonIndex,setActiveLessonIndex]=useState(0);
  const [completed,setCompleted]=useState(()=>{try{return JSON.parse(localStorage.getItem('codebuddyCompletedLessons')||'[]')}catch{return []}});
  const [showTask,setShowTask]=useState(false);
  const [taskAnswer,setTaskAnswer]=useState('');
  const activeCourse=LEARN_COURSES.find(c=>c.id===activeCourseId);
  useEffect(()=>{const requested=searchParams.get('course');if(requested&&LEARN_COURSES.some(c=>c.id===requested)){setActiveCourseId(requested);setActiveLessonIndex(0);}},[searchParams]);
  const activeLesson=activeCourse?.lessons[activeLessonIndex];
  const lessonKey=(courseId,index)=>`${courseId}:${index}`;
  const completedForCourse=activeCourse?activeCourse.lessons.filter((_,i)=>completed.includes(lessonKey(activeCourse.id,i))).length:0;
  function toggleComplete(){
    if(!activeCourse)return;
    const key=lessonKey(activeCourse.id,activeLessonIndex);
    const next=completed.includes(key)?completed.filter(x=>x!==key):[...completed,key];
    setCompleted(next);localStorage.setItem('codebuddyCompletedLessons',JSON.stringify(next));recordActivity(false);
  }
  function openCourse(course){setActiveCourseId(course.id);setActiveLessonIndex(0);setShowTask(false);setTaskAnswer('');setSearchParams({course:course.id});}
  function closeCourse(){setActiveCourseId(null);setShowTask(false);setSearchParams({});}
  function goLesson(index){setActiveLessonIndex(index);setShowTask(false);setTaskAnswer('');}
  if(activeCourse&&activeLesson){
    const isDone=completed.includes(lessonKey(activeCourse.id,activeLessonIndex));
    return <div className="learning-detail">
      <button className="learning-back" onClick={closeCourse}><ChevronRight size={15}/> Back to all courses</button>
      <div className="learning-detail-heading"><div><div className="eyebrow">{activeCourse.name.toUpperCase()}</div><h1>{activeLesson.title}</h1><p>{activeCourse.description}</p></div><span className="tag">{activeCourse.level}</span></div>
      <div className="learning-layout">
        <aside className="panel learning-sidebar"><div className="learning-sidebar-title"><b>Course content</b><small>{completedForCourse}/{activeCourse.lessons.length} completed</small></div><div className="learning-progress-track"><i style={{width:`${completedForCourse/activeCourse.lessons.length*100}%`}}/></div>{activeCourse.lessons.map((lesson,i)=><button key={lesson.title} className={`learning-lesson-link ${i===activeLessonIndex?'active':''}`} onClick={()=>goLesson(i)}><span className="learning-lesson-number">{completed.includes(lessonKey(activeCourse.id,i))?'✓':String(i+1).padStart(2,'0')}</span><span><b>{lesson.title}</b><small>{lesson.duration}</small></span></button>)}</aside>
        <article className="panel learning-content"><div className="learning-content-top"><span className="tag">LESSON {String(activeLessonIndex+1).padStart(2,'0')}</span><small>{activeLesson.duration} read</small></div><p className="learning-intro">{activeLesson.intro}</p>{activeLesson.sections.map(([heading,body])=><section className="learning-section" key={heading}><h3>{heading}</h3><p>{body}</p></section>)}<div className="learning-code-heading"><b><Code2 size={15}/> Example</b><span>{activeCourse.id==='web'?'HTML / CSS':'Code example'}</span></div><pre className="learning-code"><code>{activeLesson.code}</code></pre><div className="learning-output"><b>Expected result</b><pre>{activeLesson.output}</pre></div><div className="learning-task"><div><span className="eyebrow">TRY IT YOURSELF</span><h3>Quick task</h3><p>{activeLesson.task}</p></div><button className="btn-outline" onClick={()=>setShowTask(v=>!v)}>{showTask?'Hide task notes':'Write my answer'}</button>{showTask&&<textarea value={taskAnswer} onChange={e=>setTaskAnswer(e.target.value)} placeholder="Write your solution or notes here..."/>}</div><div className="learning-actions"><button className="btn-outline" disabled={activeLessonIndex===0} onClick={()=>goLesson(activeLessonIndex-1)}>Previous lesson</button><button className={`btn-primary ${isDone?'learning-completed':''}`} onClick={toggleComplete}>{isDone?'Completed ✓':'Mark as completed'}</button><button className="btn-outline" disabled={activeLessonIndex===activeCourse.lessons.length-1} onClick={()=>goLesson(activeLessonIndex+1)}>Next lesson <ChevronRight size={15}/></button></div></article>
      </div>
    </div>
  }
  return <><div className="page-title"><div className="eyebrow">LEARN AT YOUR PACE</div><h1>Explore <span>programming</span></h1><p>Clear explanations, bite-sized lessons, and practice that makes concepts stick.</p></div><div className="filter-row">{['All','Beginner','Intermediate'].map(f=><button className={`filter-chip ${filter===f?'selected':''}`} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div><div className="topic-grid">{LEARN_COURSES.filter(t=>filter==='All'||t.level===filter).map((t,i)=>{const done=t.lessons.filter((_,j)=>completed.includes(lessonKey(t.id,j))).length;return <article className="topic-card" key={t.id}><div className={`topic-art art-${i}`}><Code2 size={28}/><span>{t.id.toUpperCase()}</span></div><div className="topic-meta"><span className="tag">{t.level}</span><small>{t.lessons.length} lessons</small></div><h3>{t.name}</h3><p>{t.description}</p><div className="course-progress-line"><i style={{width:`${done/t.lessons.length*100}%`}}/></div><small className="course-progress-caption">{done} of {t.lessons.length} lessons completed</small><button className="btn-outline full-btn" onClick={()=>openCourse(t)}>{done?'Continue learning':'Start learning'} <ChevronRight size={16}/></button></article>})}</div></>
}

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
    recordActivity(true);
    setChecking(true);
    setFeedback(null);
    setStatus('Loading Python runtime...');
    try {
      const results = await runPracticePython(answer, question.tests, setStatus);
      const passed = results.filter((item) => item.passed).length;
      const allPassed = passed === question.tests.length;
      if (allPassed) recordActivity(false);
      const alreadyCompleted = progress.completed.includes(level);
      let nextProgress = progress;

      if (allPassed && !alreadyCompleted) {
        nextProgress = {
          completed: [...progress.completed, level],
          xp: progress.xp + question.xp,
        };
        setProgress(nextProgress);
        localStorage.setItem('codebuddyPracticeProgress', JSON.stringify(nextProgress));recordActivity(false);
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
      recordActivity(true);
    } catch (error) {
      setOutput(error.message || 'An unexpected execution error occurred.');
      setStatus('Error');
      recordActivity(true);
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
  const snapshot=useProgressSnapshot();
  useEffect(()=>{setDraftName(studentName)},[studentName]);
  const initials=(studentName.trim()[0]||'S').toUpperCase();
  const totalLessons=LEARN_COURSES.reduce((sum,course)=>sum+course.lessons.length,0);
  const completedLessons=snapshot.lessons.length;
  const completedChallenges=snapshot.practice.completed?.length||0;
  const streak=getStreak(snapshot.activity);
  function saveProfile(event){
    event.preventDefault();
    const cleanName=draftName.trim();
    if(!cleanName){setError('Please enter your name.');return;}
    onSaveName(cleanName);setEditing(false);setError('');
  }
  return <>
    <div className="page-title"><div className="eyebrow">YOUR CODING IDENTITY</div><h1>{studentName} <span>profile</span></h1><p>Celebrate your progress and see how far you've come.</p></div>
    <div className="panel profile-card"><div className="profile-cover"/><div className="profile-details"><div className="avatar avatar-large">{initials}</div><div><h2>{studentName}</h2><p>Curious learner · Your learning journey</p></div><button className="btn-outline edit-btn" onClick={()=>{setDraftName(studentName);setError('');setEditing(true)}}>Edit profile</button></div><div className="profile-stat-row"><div><b>{snapshot.sessions}</b><small>Coding sessions</small></div><div><b>{completedChallenges}</b><small>Problems solved</small></div><div><b>{streak} days</b><small>Current streak</small></div><div><b>{completedLessons}/{totalLessons}</b><small>Lessons completed</small></div><div><b>{snapshot.practice.xp||0} XP</b><small>Total score</small></div></div></div>
    <div className="panel achievements-panel"><h2>Achievements</h2><div className="badge-grid"><div>🌱<b>First Steps</b><small>{completedLessons>0?'Started learning':'Complete your first lesson'}</small></div><div>⚡<b>Quick Learner</b><small>{completedLessons>=5?'Finished 5 lessons':`${Math.max(0,5-completedLessons)} lessons to go`}</small></div><div>🏆<b>Problem Solver</b><small>{completedChallenges>=3?'Solved 3 challenges':`${Math.max(0,3-completedChallenges)} challenges to go`}</small></div></div></div>
    {editing&&<div className="profile-modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setEditing(false)}}><section className="profile-modal" role="dialog" aria-modal="true" aria-labelledby="edit-profile-title"><div className="profile-modal-head"><div><span className="eyebrow">YOUR CODING IDENTITY</span><h2 id="edit-profile-title">Edit profile</h2></div><button className="icon-btn" aria-label="Close" onClick={()=>setEditing(false)}><X size={19}/></button></div><form onSubmit={saveProfile}><label htmlFor="profile-name">Student name</label><input id="profile-name" className="input profile-name-input" autoFocus maxLength={40} value={draftName} onChange={event=>{setDraftName(event.target.value);setError('')}} placeholder="Enter your name"/>{error&&<p className="profile-form-error">{error}</p>}<div className="profile-modal-actions"><button type="button" className="btn-outline" onClick={()=>setEditing(false)}>Cancel</button><button type="submit" className="btn-primary">Save Changes</button></div></form></section></div>}
  </>;
}

function Auth(){const [mode,setMode]=useState('login');const [email,setEmail]=useState('');const [name,setName]=useState('');const [message,setMessage]=useState('');return <div className="auth-screen"><div className="auth-card"><div className="brand auth-brand"><div className="brand-mark"><Code2/></div><span>code<span className="brand-accent">buddy</span></span></div><div className="eyebrow">YOUR CODING JOURNEY STARTS HERE</div><h1>{mode==='login'?'Welcome back':mode==='register'?'Create your account':'Reset your password'}</h1><p>{mode==='login'?'Sign in to continue learning with your AI tutor.':'A little progress every day adds up.'}</p>{mode==='register'&&<input className="input" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)}/>}<input className="input" type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>{mode!=='forgot'&&<input className="input" type="password" placeholder="Password"/>}<button className="btn-primary auth-submit" onClick={()=>{if(!email.includes('@')){setMessage('Please enter a valid email address.');return}localStorage.setItem('studentEmail',email);if(name)localStorage.setItem('studentName',name);setMessage(mode==='forgot'?'Demo mode: password reset would be sent by your auth provider.':'Demo sign-in successful! Your dashboard is ready.')}}>{mode==='login'?'Sign in':mode==='register'?'Create account':'Send reset link'}</button>{message&&<div className="inline-feedback">{message}</div>}<div className="auth-links"><button onClick={()=>setMode(mode==='forgot'?'login':'forgot')}>{mode==='forgot'?'Back to sign in':'Forgot password?'}</button><span>·</span><button onClick={()=>setMode(mode==='register'?'login':'register')}>{mode==='register'?'Sign in':'Create account'}</button></div><small className="demo-label">DEMO AUTHENTICATION · CONNECT FIREBASE AUTH FOR PRODUCTION</small></div></div>}
export default function App(){const [authenticated,setAuthenticated]=useState(true);const [studentName,setStudentName]=useState(()=>localStorage.getItem('studentName')||'Student');useEffect(()=>{document.title='CodeBuddy — AI Code Tutor'},[]);function saveStudentName(name){localStorage.setItem('studentName',name);setStudentName(name)}if(!authenticated)return <Auth/>;return <Layout studentName={studentName}><Routes><Route path="/" element={<Dashboard studentName={studentName}/>}/><Route path="/dashboard" element={<Dashboard studentName={studentName}/>}/><Route path="/tutor" element={<Tutor/>}/><Route path="/learn" element={<Learn/>}/><Route path="/practice" element={<Practice/>}/><Route path="/playground" element={<Playground/>}/><Route path="/profile" element={<Profile studentName={studentName} onSaveName={saveStudentName}/>}/><Route path="/login" element={<Auth/>}/><Route path="*" element={<Dashboard/>}/></Routes><footer className="footer">Made for curious minds <span>♥</span> · CodeBuddy AI Tutor</footer></Layout>}
