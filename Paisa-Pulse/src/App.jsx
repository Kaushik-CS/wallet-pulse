import React, { useEffect, useMemo, useRef, useState } from 'react';
import './App.css';
import {
  Activity, ArrowDownLeft, ArrowUpRight, Bell, CalendarDays, Check, ChevronDown,
  CircleHelp, Command, CreditCard, Download, FileUp, Filter, Gauge, Gem, Goal,
  LayoutDashboard, Menu, MoreHorizontal, Plus, Search, Settings2, ShieldCheck,
  Sparkles, Target, Trash2, TrendingDown, TrendingUp, Wallet, X, Zap
} from 'lucide-react';
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';

const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n)||0);
const today = new Date().toISOString().slice(0,10);
const seed = [
  {id:1,title:'Monthly stipend',category:'Income',amount:18000,date:today,kind:'income',note:'Monthly income'},
  {id:2,title:'Cafe Coffee Day',category:'Food & Drink',amount:285,date:today,kind:'expense',note:'Coffee'},
  {id:3,title:'Uber ride',category:'Transport',amount:190,date:today,kind:'expense',note:'Campus to home'},
  {id:4,title:'Netflix',category:'Subscriptions',amount:649,date:today,kind:'expense',note:'Monthly plan'},
  {id:5,title:'Grocery store',category:'Shopping',amount:1240,date:today,kind:'expense',note:'Essentials'},
  {id:6,title:'Electricity bill',category:'Bills',amount:1150,date:today,kind:'expense',note:'Utility'},
  {id:7,title:'Freelance project',category:'Income',amount:4500,date:today,kind:'income',note:'Project payment'},
  {id:8,title:'Dinner with friends',category:'Food & Drink',amount:760,date:today,kind:'expense',note:'Dining'},
];
const categories = ['Food & Drink','Transport','Shopping','Bills','Subscriptions','Health','Education','Entertainment','Other'];
const colors = ['#a78bfa','#8b5cf6','#6d5ce8','#c084fc','#d8b4fe','#7c3aed','#9f67ff','#bb9af7','#5b4bc4'];
const initialBudgets = {'Food & Drink':5000,'Transport':2500,'Shopping':4000,'Bills':3000,'Subscriptions':1200,'Health':1500,'Education':2500,'Entertainment':1800,'Other':2000};

function parseSms(text) {
  const lines = text.split(/\n|(?<=[.!?])\s+/).map(s=>s.trim()).filter(Boolean);
  const out=[];
  for (const line of lines) {
    const amt = line.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)|(?:debited|spent|paid|purchase|credited|received)[^\d₹]{0,30}(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d{1,2})?)/i);
    if (!amt) continue;
    const raw = (amt[1]||amt[2]||'').replace(/,/g,'');
    const amount = Number(raw); if (!amount || !Number.isFinite(amount)) continue;
    const kind = /credited|received|salary|refund/i.test(line) ? 'income':'expense';
    const merchant = line.match(/(?:at|to|from|via)\s+([A-Za-z0-9&*._ -]{2,35})/i);
    const title = merchant?.[1]?.trim().replace(/[.].*$/,'') || (kind==='income'?'Money received':'Imported transaction');
    const category = /uber|ola|metro|fuel|petrol/i.test(line)?'Transport':/swiggy|zomato|cafe|restaurant|food/i.test(line)?'Food & Drink':/amazon|flipkart|mall/i.test(line)?'Shopping':/netflix|spotify/i.test(line)?'Subscriptions':'Other';
    out.push({id:Date.now()+Math.random(),title,category,amount,date:today,kind,note:'Parsed from pasted SMS — review this entry'});
  }
  return out;
}

function App(){
  const [tx,setTx]=useState(()=>{try{return JSON.parse(localStorage.getItem('paisa-pulse-tx'))||seed}catch{return seed}});
  const [budgets,setBudgets]=useState(()=>{try{return JSON.parse(localStorage.getItem('paisa-pulse-budgets'))||initialBudgets}catch{return initialBudgets}});
  const [tab,setTab]=useState('Overview');
  const [query,setQuery]=useState('');
  const [filter,setFilter]=useState('All');
  const [modal,setModal]=useState('');
  const [editing,setEditing]=useState(null);
  const [sms,setSms]=useState('');
  const [toast,setToast]=useState('');
  const [intro,setIntro]=useState(!sessionStorage.getItem('pp-intro'));
  const [cursor,setCursor]=useState({x:-300,y:-300});
  const [mobileNav,setMobileNav]=useState(false);
  const [form,setForm]=useState({title:'',amount:'',category:'Food & Drink',date:today,kind:'expense',note:''});
  const fileRef=useRef(null);
  useEffect(()=>{localStorage.setItem('paisa-pulse-tx',JSON.stringify(tx))},[tx]);
  useEffect(()=>{localStorage.setItem('paisa-pulse-budgets',JSON.stringify(budgets))},[budgets]);
  useEffect(()=>{const fn=e=>setCursor({x:e.clientX,y:e.clientY});window.addEventListener('pointermove',fn);return()=>window.removeEventListener('pointermove',fn)},[]);
  useEffect(()=>{if(intro){const t=setTimeout(()=>{setIntro(false);sessionStorage.setItem('pp-intro','1')},1900);return()=>clearTimeout(t)}},[intro]);
  useEffect(()=>{if(toast){const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t)}},[toast]);

  const income=tx.filter(t=>t.kind==='income').reduce((s,t)=>s+Number(t.amount),0);
  const expenses=tx.filter(t=>t.kind==='expense').reduce((s,t)=>s+Number(t.amount),0);
  const balance=income-expenses, savings=income?Math.max(0,Math.round((balance/income)*100)):0;
  const spentByCat=categories.map((c,i)=>({name:c,value:tx.filter(t=>t.kind==='expense'&&t.category===c).reduce((s,t)=>s+Number(t.amount),0),color:colors[i]})).filter(x=>x.value>0);
  const monthly=useMemo(()=>{const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return names.map((m,i)=>({month:m,income:tx.filter(t=>t.kind==='income'&&new Date(t.date).getMonth()===i).reduce((s,t)=>s+Number(t.amount),0),spending:tx.filter(t=>t.kind==='expense'&&new Date(t.date).getMonth()===i).reduce((s,t)=>s+Number(t.amount),0)}))},[tx]);
  const visible=tx.filter(t=>(filter==='All'||t.kind===filter.toLowerCase())&&(`${t.title} ${t.category} ${t.note||''}`).toLowerCase().includes(query.toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date));
  const largest=[...spentByCat].sort((a,b)=>b.value-a.value)[0];
  const budgetAlerts=categories.filter(c=>{const spent=tx.filter(t=>t.kind==='expense'&&t.category===c).reduce((s,t)=>s+Number(t.amount),0);return spent>budgets[c]});
  const show=(msg)=>setToast(msg);

  function openAdd(){setEditing(null);setForm({title:'',amount:'',category:'Food & Drink',date:today,kind:'expense',note:''});setModal('transaction')}
  function openEdit(t){setEditing(t);setForm({...t,amount:String(t.amount)});setModal('transaction')}
  function saveTx(e){e.preventDefault();if(!form.title.trim()||Number(form.amount)<=0)return;const item={...form,id:editing?.id||Date.now(),amount:Number(form.amount)};setTx(old=>editing?old.map(t=>t.id===editing.id?item:t):[item,...old]);setModal('');show(editing?'Transaction updated':'Transaction added')}
  function delTx(id){setTx(old=>old.filter(t=>t.id!==id));show('Transaction removed')}
  function importSms(){const rows=parseSms(sms);if(!rows.length){show('No amount found. Try a bank SMS containing ₹ amount.');return}setTx(old=>[...rows,...old]);setSms('');setModal('');show(`${rows.length} transaction(s) imported — please review`)}
  function exportCsv(){const rows=[['Date','Title','Category','Type','Amount','Note'],...tx.map(t=>[t.date,t.title,t.category,t.kind,t.amount,t.note||''])];const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='paisa-pulse-transactions.csv';a.click();URL.revokeObjectURL(a.href);show('CSV exported')}
  function importCsv(file){if(!file)return;const reader=new FileReader();reader.onload=()=>{const lines=String(reader.result).split(/\r?\n/).slice(1).filter(Boolean);const rows=lines.map((line,i)=>{const c=line.split(',').map(x=>x.replace(/^"|"$/g,''));return {id:Date.now()+i,date:c[0]||today,title:c[1]||'Imported',category:categories.includes(c[2])?c[2]:'Other',kind:c[3]==='income'?'income':'expense',amount:Number(c[4])||0,note:c[5]||'CSV import'}}).filter(x=>x.amount>0);setTx(old=>[...rows,...old]);show(`${rows.length} rows imported`)};reader.readAsText(file)}
  const nav=[['Overview',LayoutDashboard],['Transactions',Activity],['Budgets',Target],['Insights',Sparkles]];
  return <div className="app-shell" style={{'--mx':`${cursor.x}px`,'--my':`${cursor.y}px`}}>
    <div className="cursor-aura"/>
    {intro&&<div className="intro"><div className="intro-orbit orbit-one"/><div className="intro-orbit orbit-two"/><div className="intro-core"><div className="brand-mark"><Activity size={26}/></div><div className="intro-word">PAISA <span>PULSE</span></div><p>MONEY, IN RHYTHM.</p><div className="intro-line"><i/></div></div></div>}
    <aside className={`sidebar ${mobileNav?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Activity size={21}/></div><div><b>PAISA<span> PULSE</span></b><small>PERSONAL FINANCE OS</small></div></div>
      <div className="side-label">WORKSPACE</div>
      {nav.map(([n,I])=><button key={n} className={`nav-link ${tab===n?'active':''}`} onClick={()=>{setTab(n);setMobileNav(false)}}><I size={17}/>{n}{n==='Budgets'&&budgetAlerts.length>0&&<em>{budgetAlerts.length}</em>}</button>)}
      <div className="side-label tools-label">TOOLS</div>
      <button className="nav-link" onClick={()=>setModal('sms')}><Zap size={17}/> SMS quick import</button>
      <button className="nav-link" onClick={exportCsv}><Download size={17}/> Export data</button>
      <div className="sidebar-bottom"><div className="privacy-card"><ShieldCheck size={18}/><b>Your money stays yours.</b><p>Stored locally in this browser. No bank connection.</p></div><div className="profile"><div className="avatar">K</div><div><b>Personal wallet</b><small>LOCAL WORKSPACE</small></div><MoreHorizontal size={18}/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(!mobileNav)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{tab}</b></div><div className="top-actions"><div className="live-pill"><i/> LOCAL MODE</div><button className="icon-btn" title="Import CSV" onClick={()=>fileRef.current?.click()}><FileUp size={17}/></button><input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={e=>importCsv(e.target.files[0])}/><button className="icon-btn" onClick={()=>setModal('sms')} title="Quick import"><Bell size={17}/></button><button className="add-btn" onClick={openAdd}><Plus size={16}/> Add transaction</button></div></header>
      <div className="content">
        <section className="welcome-row"><div><div className="eyebrow"><span/> YOUR FINANCIAL COMMAND CENTRE</div><h1>Money, in <span>rhythm.</span></h1><p>A clearer view of what comes in, what goes out, and what stays.</p></div><div className="date-chip"><CalendarDays size={15}/> {new Date().toLocaleDateString('en-IN',{day:'2-digit',month:'long',year:'numeric'})}</div></section>
        <section className="metric-grid">
          <Metric title="TOTAL BALANCE" value={money(balance)} icon={Wallet} tone="purple" note="Income minus expenses"/>
          <Metric title="TOTAL INCOME" value={money(income)} icon={ArrowDownLeft} tone="green" note="Money received"/>
          <Metric title="TOTAL SPENDING" value={money(expenses)} icon={ArrowUpRight} tone="pink" note="Money spent"/>
          <Metric title="SAVINGS RATE" value={`${savings}%`} icon={Gauge} tone="blue" note="Of recorded income"/>
        </section>
        {tab==='Overview'&&<><section className="panel-grid"><div className="panel chart-panel"><div className="panel-head"><div><div className="eyebrow">CASHFLOW ANALYTICS</div><h2>Income vs spending</h2></div><span className="period-tag">YEAR VIEW <ChevronDown size={13}/></span></div><div className="chart-legend"><span><i className="legend-income"/> Income</span><span><i className="legend-spend"/> Spending</span></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={monthly}><defs><linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a78bfa" stopOpacity={.28}/><stop offset="100%" stopColor="#a78bfa" stopOpacity={0}/></linearGradient><linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e879f9" stopOpacity={.2}/><stop offset="100%" stopColor="#e879f9" stopOpacity={0}/></linearGradient></defs><CartesianGrid stroke="#292238" strokeDasharray="3 5" vertical={false}/><XAxis dataKey="month" stroke="#746b88" tickLine={false} axisLine={false}/><YAxis stroke="#746b88" tickLine={false} axisLine={false} tickFormatter={v=>v?`${v/1000}k`:0} width={35}/><Tooltip contentStyle={{background:'#171222',border:'1px solid #3a2c54',borderRadius:12,color:'#fff'}} formatter={v=>money(v)}/><Area type="monotone" dataKey="income" stroke="#a78bfa" strokeWidth={2.5} fill="url(#incomeFill)"/><Area type="monotone" dataKey="spending" stroke="#e879f9" strokeWidth={2.5} fill="url(#spendFill)"/></AreaChart></ResponsiveContainer></div></div><div className="panel category-panel"><div className="panel-head"><div><div className="eyebrow">WHERE IT GOES</div><h2>Spending mix</h2></div><button className="dots" onClick={()=>setTab('Transactions')}><MoreHorizontal/></button></div>{spentByCat.length?<><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={spentByCat} dataKey="value" nameKey="name" innerRadius={66} outerRadius={91} paddingAngle={4} stroke="none">{spentByCat.map((d,i)=><Cell key={i} fill={d.color}/>)}</Pie><Tooltip contentStyle={{background:'#171222',border:'1px solid #3a2c54',borderRadius:12}} formatter={v=>money(v)}/></PieChart></ResponsiveContainer><div className="donut-center"><b>{money(expenses)}</b><small>TOTAL SPENT</small></div></div><div className="category-legend">{spentByCat.slice(0,5).map(c=><div key={c.name}><span><i style={{background:c.color}}/>{c.name}</span><b>{money(c.value)}</b></div>)}</div></>:<Empty text="Add expenses to see your spending mix."/>}</div></section>
        <section className="lower-grid"><div className="panel transactions-panel"><div className="panel-head"><div><div className="eyebrow">LATEST ACTIVITY</div><h2>Recent transactions</h2></div><button className="text-btn" onClick={()=>setTab('Transactions')}>View all <ArrowUpRight size={14}/></button></div><TransactionList rows={visible.slice(0,5)} onEdit={openEdit} onDelete={delTx}/></div><div className="panel insight-card"><div className="insight-icon"><Sparkles/></div><div className="eyebrow">PULSE CHECK</div><h2>{largest?`${largest.name} is your top spend.`:'Your money story starts here.'}</h2><p>{largest?`You've spent ${money(largest.value)} in ${largest.name.toLowerCase()} across the transactions recorded. Keep an eye on this category as the month goes on.`:'Add a few transactions and Paisa Pulse will surface useful patterns from your activity.'}</p><button className="outline-btn" onClick={()=>setTab('Insights')}>Explore insights <ArrowUpRight size={14}/></button></div></section></>}
        {tab==='Transactions'&&<section className="panel full-panel"><div className="panel-head"><div><div className="eyebrow">YOUR MONEY MOVEMENT</div><h2>All transactions</h2></div><button className="add-btn" onClick={openAdd}><Plus size={15}/> Add new</button></div><div className="table-tools"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search merchant or category..."/></div><div className="filter-tabs">{['All','Expense','Income'].map(f=><button className={filter===f?'selected':''} onClick={()=>setFilter(f)} key={f}>{f}</button>)}</div></div><TransactionList rows={visible} onEdit={openEdit} onDelete={delTx}/></section>}
        {tab==='Budgets'&&<section className="budget-page"><div className="section-intro"><div><div className="eyebrow">SPEND WITH INTENTION</div><h2>Budget control</h2><p>Set monthly guardrails for the categories that matter.</p></div><div className="budget-total"><small>MONTHLY LIMITS</small><b>{money(Object.values(budgets).reduce((a,b)=>a+b,0))}</b></div></div><div className="budget-grid">{categories.map((c,i)=>{const spent=tx.filter(t=>t.kind==='expense'&&t.category===c).reduce((s,t)=>s+Number(t.amount),0),pct=Math.min(100,spent/(budgets[c]||1)*100),over=spent>budgets[c];return <div className="panel budget-card" key={c}><div className="budget-title"><span><i style={{background:colors[i]}}/>{c}</span><b>{money(spent)} <small>/ {money(budgets[c])}</small></b></div><div className="progress"><i className={over?'over':''} style={{width:`${pct}%`,background:colors[i]}}/></div><div className="budget-foot"><span>{over?'Limit exceeded':`${Math.round(pct)}% used`}</span><button onClick={()=>{const v=prompt(`Monthly budget for ${c} (₹):`,budgets[c]);if(v!==null&&Number(v)>0)setBudgets(b=>({...b,[c]:Number(v)}))}}>Edit limit</button></div></div>})}</div></section>}
        {tab==='Insights'&&<section className="insights-page"><div className="section-intro"><div><div className="eyebrow">PATTERNS, NOT GUESSES</div><h2>Your money pulse</h2><p>Simple observations based only on transactions saved in this browser.</p></div></div><div className="insight-grid"><div className="panel insight-stat"><TrendingUp/><small>SAVINGS RATE</small><b>{savings}%</b><p>{balance>=0?'Your recorded income is higher than spending.':'Your recorded spending is higher than income.'}</p></div><div className="panel insight-stat"><TrendingDown/><small>TOP SPENDING CATEGORY</small><b>{largest?.name||'Not enough data'}</b><p>{largest?`${money(largest.value)} recorded in this category.`:'Add expenses to reveal your top category.'}</p></div><div className="panel insight-stat"><Goal/><small>BUDGET ALERTS</small><b>{budgetAlerts.length}</b><p>{budgetAlerts.length?`Over budget: ${budgetAlerts.join(', ')}.`:'No category is over its current limit.'}</p></div></div><div className="panel tip-panel"><Sparkles/><div><h3>A useful habit</h3><p>Record small purchases as they happen. Your insights become more useful when transactions are complete and categories are accurate.</p></div></div></section>}
        <footer className="footer"><span>PAISA PULSE <i>●</i> PERSONAL FINANCE OS</span><span><ShieldCheck size={13}/> PRIVATE BY DESIGN · LOCAL BROWSER STORAGE</span></footer>
      </div>
    </main>
    {modal==='transaction'&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><form className="modal" onSubmit={saveTx}><div className="modal-head"><div><div className="eyebrow">{editing?'EDIT ENTRY':'NEW ENTRY'}</div><h2>{editing?'Update transaction':'Add transaction'}</h2></div><button type="button" className="icon-btn" onClick={()=>setModal('')}><X/></button></div><label>Transaction name<input required autoFocus value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Dinner at cafe"/></label><div className="form-row"><label>Amount (₹)<input required type="number" min="0.01" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00"/></label><label>Type<select value={form.kind} onChange={e=>setForm({...form,kind:e.target.value})}><option value="expense">Expense</option><option value="income">Income</option></select></label></div><div className="form-row"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{(form.kind==='income'?['Income','Other']:categories).map(c=><option key={c}>{c}</option>)}</select></label><label>Date<input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label></div><label>Note (optional)<input value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Add a little context"/></label><button className="add-btn modal-submit"><Check size={16}/> Save transaction</button></form></div>}
    {modal==='sms'&&<div className="modal-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setModal('')}><div className="modal"><div className="modal-head"><div><div className="eyebrow">QUICK CAPTURE</div><h2>Paste bank SMS</h2></div><button className="icon-btn" onClick={()=>setModal('')}><X/></button></div><div className="privacy-note"><ShieldCheck size={17}/> Parsing happens locally in this tab. Never paste OTPs, PINs or full account details.</div><label>SMS text<textarea rows="7" value={sms} onChange={e=>setSms(e.target.value)} placeholder="Your A/c XX1234 is debited by Rs. 450.00 at Swiggy..."/></label><button className="add-btn modal-submit" onClick={importSms}><Zap size={16}/> Parse transactions</button><p className="modal-hint">Heuristic parsing only. Check every imported amount, merchant and category.</p></div></div>}
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
    <button className="scroll-top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} title="Back to top"><ChevronDown size={17}/></button>
  </div>
}
function Metric({title,value,icon:Icon,tone,note}){return <div className="metric-card"><div className="metric-top"><span>{title}</span><div className={`metric-icon ${tone}`}><Icon size={18}/></div></div><b>{value}</b><small>{note}</small><div className="metric-spark"><i/></div></div>}
function Empty({text}){return <div className="empty"><Sparkles size={20}/><p>{text}</p></div>}
function TransactionList({rows,onEdit,onDelete}){return <div className="transaction-list">{rows.length?rows.map(t=><div className="transaction-row" key={t.id}><div className={`tx-icon ${t.kind}`} >{t.kind==='income'?<ArrowDownLeft size={17}/>:<CreditCard size={17}/>}</div><div className="tx-main"><b>{t.title}</b><small>{t.category} · {new Date(t.date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'})}</small></div><strong className={t.kind}>{t.kind==='income'?'+':'−'}{money(t.amount)}</strong><div className="tx-actions"><button onClick={()=>onEdit(t)} title="Edit"><Settings2 size={15}/></button><button onClick={()=>onDelete(t.id)} title="Delete"><Trash2 size={15}/></button></div></div>):<Empty text="No transactions match. Add one or adjust your search."/>}</div>}
export default App;
