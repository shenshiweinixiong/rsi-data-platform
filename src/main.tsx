import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, CheckCircle2, CircleAlert, GitBranch, Play, RotateCcw } from 'lucide-react';
import localCases from '../case1-10.json';
import localResults from '../results1-10.json';
import structure from '../structure.json';
import './style.css';

type Entry = (typeof localCases)[number];
type Result = (typeof localResults)[number];
const nodes = structure.nodes.map((node) => node.id);

function App() {
  const [index, setIndex] = useState(0);
  const [cases, setCases] = useState<Entry[]>(localCases);
  const [results, setResults] = useState<Result[]>(localResults);
  const [connected, setConnected] = useState(false);
  const [running, setRunning] = useState(false);
  const [view, setView] = useState<'overview' | 'evidence'>('overview');
  const [message, setMessage] = useState('');
  const [replay, setReplay] = useState<string[] | null>(null);
  const current = cases[index];
  const result = results[index];

  useEffect(() => {
    Promise.all([fetch('/api/cases'), fetch('/api/results')])
      .then(async ([a, b]) => {
        if (!a.ok || !b.ok) throw Error('backend unavailable');
        const remoteCases = await a.json() as Entry[];
        const remoteResults = await b.json() as Result[];
        if (remoteCases.length !== 10 || remoteResults.length !== 10 || remoteCases.some((c, i) => c.id !== localCases[i].id)) throw Error('case mismatch');
        setCases(remoteCases); setResults(remoteResults); setConnected(true); setMessage('');
      }).catch(() => { setConnected(false); setMessage('后端未连接：当前显示内置的十题历史记录。启动后端后刷新页面。'); });
  }, []);

  async function inspect() {
    if (!connected || running) return;
    setRunning(true); setMessage(''); setReplay(null);
    try {
      const response = await fetch(`/api/cases/${index + 1}/inspect`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ graph: structure }),
      });
      if (!response.ok) throw Error(`复核失败：HTTP ${response.status}`);
      const data = await response.json() as { id: string; events: string[]; status: string };
      if (data.id !== current.id) throw Error('任务编号不一致');
      setReplay(data.events); setView('evidence');
    } catch (error) { setMessage(error instanceof Error ? error.message : '请求失败'); }
    finally { setRunning(false); }
  }

  function select(i: number) { setIndex(i); setView('overview'); setReplay(null); setMessage(''); }

  return <main className="shell">
    <aside className="rail">
      <div className="brand"><GitBranch size={22}/><div><strong>RSI / DATA</strong><span>OFFICEBENCH · 10 CASES</span></div></div>
      <div className="rail-heading">案例目录 <span>01 — 10</span></div>
      <nav aria-label="案例目录">{cases.map((item, i) => <button key={item.id} type="button" className={i === index ? 'case active' : 'case'} onClick={() => select(i)}><span className="case-index">{String(i + 1).padStart(2, '0')}</span><span className="case-text"><strong>{item.title}</strong><small>{item.id} · {item.kind}</small></span><ArrowRight size={16}/></button>)}</nav>
      <div className="rail-bottom"><span className={connected ? 'dot online' : 'dot'}/>{connected ? 'Spring 接口已连接' : '离线 · 显示历史记录'}</div>
    </aside>
    <section className="work">
      <header className="topline"><span>人工编排实验 / 典型案例</span><span className="count">{String(index + 1).padStart(2, '0')} / 10</span></header>
      <div className="content">
        <div className="title-row"><div><div className="eyebrow">CASE {String(index + 1).padStart(2, '0')} <span>·</span> {current.id}</div><h1>{current.title}</h1><p>{current.task}</p></div><div className="outcome"><CheckCircle2 size={16}/>{result.status === 'passed' ? '本机后测通过' : '待核查'}</div></div>
        <div className="tabs"><button className={view === 'overview' ? 'tab current' : 'tab'} onClick={() => setView('overview')}>分析与编排</button><button className={view === 'evidence' ? 'tab current' : 'tab'} onClick={() => setView('evidence')}>运行证据</button></div>
        {message && <div className="notice"><CircleAlert size={16}/>{message}</div>}
        {view === 'overview' ? <>
          <section className="band"><div className="section-heading"><h2>任务分析</h2><span>01 / CONTEXT</span></div><div className="compare"><div><div className="small-heading">无技能前测 · 真实记录</div><p>{current.baseline}</p></div><div><div className="small-heading">人工调整与原因</div><p>{current.reason}</p></div></div></section>
          <section className="band"><div className="section-heading"><h2>人工编排结构</h2><span>02 / EXECUTION</span></div><div className="flow"><div className="flow-step">定位输入 <ArrowRight size={16}/></div><div className="flow-step">任务分类 <ArrowRight size={16}/></div><div className="branch"><span className={current.branch === 'files' ? 'chosen' : ''}>文件处理</span><span className={current.branch === 'sheets' ? 'chosen' : ''}>表格处理</span></div><ArrowRight size={16}/><div className="flow-step">路径校验 <ArrowRight size={16}/></div><div className="branch guards"><span>语义校验</span><span>原生评分</span></div><ArrowRight size={16}/><div className="flow-step finish">条件提交</div></div><p className="subtle">8 个节点 · 9 条边 · 两条只读校验分支全部通过后提交。选择的执行分支：{current.branch === 'files' ? '文件处理' : '表格处理'}。</p></section>
          <section className="band"><div className="section-heading"><h2>结果判定</h2><span>03 / FINDING</span></div><p className="finding">{current.outcome}</p>{current.limitation && <p className="caution"><CircleAlert size={16}/>{current.limitation}</p>}</section>
        </> : <>
          <section className="band"><div className="section-heading"><h2>逐节点记录</h2><span>{nodes.length} NODES</span></div><div className="timeline">{result.events.map((event: { node: string; state: string }, i: number) => <div key={event.node + i} className="event"><span className="event-number">{String(i + 1).padStart(2, '0')}</span><strong>{event.node}</strong><span className={event.state === 'passed' ? 'state pass' : 'state'}>{event.state}</span></div>)}</div></section>
          <section className="band"><div className="section-heading"><h2>评估与产物</h2><span>RECORDED RESULT</span></div><div className="metrics"><div><span>原始输入条件</span><strong>{result.beforePassed ? '通过' : '未通过'}</strong></div><div><span>后测条件</span><strong>{result.afterPassed ? '通过' : '未通过'}</strong></div><div><span>输出文件</span><strong>{result.outputs.length}</strong></div></div><p className="subtle">原始输入条件未通过 ≠ 模型前测失败；无技能失败依据是独立的前测记录。</p><div className="outputs">{result.outputs.map((name: string) => <code key={name}>{name}</code>)}</div><p className="subtle">输入哈希：{result.inputDigest} · 输出哈希：{result.outputDigest}</p><p className="subtle">来源：{result.source}</p>{replay && <p className="success">Spring 已重新读取并复核这份历史证据，返回 {replay.length} 条节点状态；未重新执行 OfficeBench。</p>}</section>
        </>}
      </div>
      <footer><span>历史证据展示 · 不是在线模型运行或 OfficeBench 官方完整评测</span><button type="button" onClick={() => { select(index); }} title="重置当前页面"><RotateCcw size={16}/></button><button type="button" onClick={inspect} disabled={!connected || running} title="通过 Spring 复核历史记录"><Play size={16}/>{running ? '复核中' : '复核记录'}</button></footer>
    </section>
  </main>;
}

createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
