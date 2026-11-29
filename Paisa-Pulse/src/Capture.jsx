import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Check, ClipboardPaste, EyeOff, FileSpreadsheet, Inbox, Landmark, Lock, Radar, RefreshCw, ShieldCheck, Sparkles, Trash2, TriangleAlert, Upload, X, Zap, ListPlus } from 'lucide-react';
import { money, relTime, reconcile, bankStatus } from './lib/capture.js';

const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
const viaLabel = { paste: 'Pasted', share: 'Shared', clipboard: 'Clipboard', passbook: 'e-Passbook' };

export function CaptureTab(p) {
  const on = p.consent.granted;
  return <section className="capture-page">
    <div className={`panel cap-hero ${on ? 'on' : ''}`}>
      <div className="radar"><i /><i /><i /><div className="radar-core"><Radar size={22} /></div></div>
      <div className="cap-hero-main">
        <div className="eyebrow">PERMISSION-BASED AUTO CAPTURE</div>
        <h2>Smart UPI capture <span className={`cap-chip ${on ? 'on' : ''}`}>{on ? 'ACTIVE' : 'OFF'}</span></h2>
        <p>{on ? `Permission granted ${relTime(p.consent.at)}. Paste, share or copy a UPI alert and it lands in your review queue. Nothing is logged until you approve it.` : 'Allow Paisa Pulse to read UPI alerts that you paste, share or copy. You stay in control: every entry is reviewed before it is logged.'}</p>
      </div>
      <div className="cap-hero-act">{on ? <button className="outline-btn" onClick={p.revoke}>Revoke access</button> : <button className="add-btn" onClick={p.openConsent}><ShieldCheck size={15} /> Grant permission</button>}</div>
    </div>

    <div className="cap-trust">
      <div className="panel trust-card"><b><ShieldCheck size={15} /> What it reads</b><ul><li>Only text you paste, share to the app, or copy while capture is on</li><li>UPI alerts only: amount, payee, UPI ID, ref no., date and last 4 digits</li></ul></div>
      <div className="panel trust-card"><b><EyeOff size={15} /> What it never does</b><ul><li>Read your SMS inbox or other apps' notifications</li><li>Keep raw message text. OTPs and PINs are ignored</li><li>Send anything off this device</li></ul></div>
    </div>

    {on && <div className="panel cap-auto">
      <div><b>Watch my clipboard when I return to this app</b><small>{p.clipOk === false ? 'Clipboard access is blocked. Allow it in your browser\'s site settings.' : 'Copy a UPI alert, switch back here, and it appears in the queue. Your browser asks for clipboard permission once.'}</small></div>
      <button className="text-btn" onClick={p.checkClip}><RefreshCw size={13} /> Check now</button>
      <label className="switch"><input type="checkbox" checked={p.consent.auto} onChange={e => p.setAuto(e.target.checked)} /><span /></label>
    </div>}

    <div className="panel cap-input">
      <div className="panel-head"><div><div className="eyebrow">CAPTURE</div><h2>Paste or share a UPI alert</h2></div>
        <button className="text-btn" onClick={p.loadDemo}><Sparkles size={13} /> Try demo alerts</button></div>
      <div className="cap-box">
        <textarea rows="5" value={p.capText} onChange={e => p.setCapText(e.target.value)} placeholder={'Rs.450.00 debited from A/c XX4821 on 29-11-26 to VPA swiggy@icici (UPI Ref No 412908336741)\n\nSeparate several alerts with a blank line.'} />
        {!on && <div className="cap-lock"><Lock size={16} /> Grant permission above to start capturing</div>}
      </div>
      <div className="cap-actions"><button className="add-btn" onClick={p.parseNow}><Zap size={15} /> Detect transactions</button><small>Parsed on this device. OTPs, PINs and non-UPI messages are ignored.</small></div>
    </div>

    <div className="panel">
      <div className="panel-head"><div><div className="eyebrow">REVIEW QUEUE</div><h2>Waiting for your approval {p.inbox.length > 0 && <span className="cap-count">{p.inbox.length}</span>}</h2></div>
        {p.inbox.length > 1 && <button className="add-btn" onClick={p.approveAll}><Check size={15} /> Approve all</button>}</div>
      {p.inbox.length ? <div className="queue">{p.inbox.map(i => <div className="queue-item" key={i.id}>
        <div className={`tx-icon ${i.kind === 'received' ? 'income' : ''}`}>{i.kind === 'received' ? <ArrowDownLeft size={17} /> : <ArrowUpRight size={17} />}</div>
        <div className="tx-main"><b>{i.payee} {i.upiId && <span className="upi-id">{i.upiId}</span>}</b><small>{viaLabel[i.via] || i.via} · {i.app} · {fmt(i.date)}{i.ref ? ` · Ref ${i.ref}` : ''} · {i.category}</small></div>
        <span className="conf" title="Parse confidence">{[1, 2, 3].map(n => <i key={n} className={n <= i.conf ? 'f' : ''} />)}</span>
        <select className="q-select" value={i.accountId || ''} onChange={e => p.setItemAccount(i.id, e.target.value)}><option value="">No account</option>{p.accounts.map(a => <option key={a.id} value={a.id}>{a.bank} ••{a.last4}</option>)}</select>
        <strong className={i.kind === 'received' ? 'income' : ''}>{i.kind === 'received' ? '+' : '−'}{money(i.amount)}</strong>
        <div className="queue-act"><button className="ok" onClick={() => p.approve(i.id)} title="Approve and log"><Check size={15} /></button><button onClick={() => p.dismiss(i.id)} title="Dismiss"><X size={15} /></button></div>
      </div>)}</div> : <div className="empty"><Inbox size={20} /><p>Nothing waiting. Detected UPI alerts will appear here for review.</p></div>}
    </div>

    <div className="panel how-card"><div className="eyebrow">HOW TO CAPTURE ON YOUR PHONE</div>
      <div className="how-grid"><div><b>1 · Share</b><p>Install Paisa Pulse to your home screen, then use Share on a UPI alert and pick Paisa Pulse.</p></div><div><b>2 · Copy</b><p>Long-press the alert, copy, then open Paisa Pulse. Clipboard watch picks it up.</p></div><div><b>3 · Paste</b><p>Paste one or many alerts in the box above and tap Detect.</p></div></div>
      <small className="how-note">Browsers cannot read other apps' notifications directly, so capture is always something you trigger.</small></div>
  </section>;
}

export function BankStatusTab({ accounts, passbooks, upi, inbox, onImport, onQueue, onRemove }) {
  const queuedRefs = inbox.map(i => i.ref).filter(Boolean);
  const view = accounts.map(a => { const pb = passbooks[a.id]; const rec = reconcile(a, pb, upi, queuedRefs); return { a, pb, rec, st: bankStatus(rec, pb) }; });
  const ok = view.filter(v => v.st.tone === 'ok').length;
  const open = view.reduce((s, v) => s + (v.rec ? v.rec.missing.length : 0), 0);
  const attention = view.filter(v => v.st.tone === 'bad' || v.st.tone === 'warn').length;
  return <section className="bank-page">
    <div className="section-intro"><div><div className="eyebrow">E-PASSBOOK RECONCILIATION</div><h2>Bank status</h2><p>Import an e-passbook and Paisa Pulse checks your tracker against what the bank says.</p></div>
      <div className="budget-total"><small>VERIFIED ACCOUNTS</small><b>{ok} / {accounts.length}</b></div></div>
    <div className="bank-summary">
      <div className="panel"><small>IN SYNC</small><b className="g">{ok}</b></div>
      <div className="panel"><small>NEED ATTENTION</small><b className={attention ? 'a' : ''}>{attention}</b></div>
      <div className="panel"><small>MISSING IN TRACKER</small><b className={open ? 'a' : ''}>{open}</b></div>
    </div>
    <div className="bank-grid">{view.length ? view.map(({ a, pb, rec, st }) => <div className={`panel bank-card ${st.tone}`} key={a.id}>
      <div className="acct-top"><div className="tx-icon"><Landmark size={17} /></div><div className="tx-main"><b>{a.bank}</b><small>{a.type} · ••••{a.last4}</small></div><span className={`status-badge ${st.tone}`}><i />{st.label}</span></div>
      <div className="bank-compare"><div><small>TRACKER</small><b>{money(a.balance)}</b></div><div><small>BANK PASSBOOK</small><b>{rec && rec.closing !== null ? money(rec.closing) : '—'}</b></div><div><small>DIFFERENCE</small><b className={rec && Math.abs(rec.diff) >= 1 ? 'a' : ''}>{rec && rec.closing !== null ? money(rec.diff) : '—'}</b></div></div>
      <p className="bank-hint">{st.tone === 'bad' || st.tone === 'warn' ? <TriangleAlert size={13} /> : st.tone === 'ok' ? <ShieldCheck size={13} /> : null}{st.hint}</p>
      {rec && <div className="rec-chips"><span className="ok"><Check size={11} /> {rec.matched} matched</span><span className={rec.missing.length ? 'warn' : ''}>{rec.missing.length} missing in tracker</span>{rec.queued > 0 && <span>{rec.queued} in review queue</span>}<span className={rec.extra.length ? 'warn' : ''}>{rec.extra.length} not in passbook</span></div>}
      {pb && rec && <small className="bank-meta">Passbook {fmt(rec.from)} – {fmt(rec.to)} · imported {relTime(pb.at)}</small>}
      <div className="acct-foot"><button className="bank-btn" onClick={() => onImport(a.id)}><Upload size={13} /> {pb ? 'Re-import' : 'Import e-passbook'}</button>
        {rec && rec.missing.length > 0 && <button className="bank-btn hot" onClick={() => onQueue(a.id, rec)}><ListPlus size={13} /> Queue {rec.missing.length} missing</button>}
        {pb && <button className="bank-btn" onClick={() => onRemove(a.id)} title="Remove passbook"><Trash2 size={13} /></button>}</div>
    </div>) : <div className="empty"><Landmark size={20} /><p>Add a bank account first, then import its e-passbook here.</p></div>}</div>
    <div className="panel how-card"><div className="eyebrow">ABOUT E-PASSBOOK SYNC</div><p className="bank-note"><FileSpreadsheet size={14} /> Download your passbook or statement as <b>CSV</b> from your bank's net banking or app, then import it here. It is parsed on this device and only date, narration, ref, amount and balance are kept. Live bank sync needs RBI's Account Aggregator framework through a licensed partner, which a browser-only app cannot do.</p></div>
  </section>;
}
