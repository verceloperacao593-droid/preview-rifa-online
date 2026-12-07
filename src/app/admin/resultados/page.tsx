'use client';
import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { Guard, Pill } from '../../../components/ui';
import { useDB, soldCount, drawWinner, undoDraw, CSTATUS, pad, dt } from '../../../lib/store';

export default function Resultados() {
  const db = useDB(); const [mode, setMode] = useState<Record<string, 'random' | 'manual'>>({}); const [val, setVal] = useState<Record<string, string>>({}); const [err, setErr] = useState<Record<string, string>>({});
  const winners = db.campaigns.filter((c) => c.winner);
  return <Guard perm="resultados">
    <h1 className="h1">Resultados e ganhadores</h1>
    <div className="card" style={{ marginBottom: 24 }}><h3 className="h3"><Trophy size={16} className="gold" /> Ganhadores</h3>
      {winners.length ? <table className="table"><thead><tr><th>Campanha</th><th>Número</th><th>Ganhador</th><th>Apuração</th></tr></thead><tbody>{winners.map((c) => <tr key={c.id}><td>{c.title}</td><td><span className="chip win">{pad(c.winner!.number, c.total)}</span></td><td>{c.winner!.name}{c.winner!.orderId && <small className="muted"> · {db.orders.find((o) => o.id === c.winner!.orderId)?.email}</small>}</td><td>{dt(c.winner!.at)} · {c.winner!.mode}</td></tr>)}</tbody></table> : <p className="muted">Nenhuma campanha apurada ainda.</p>}</div>
    <div style={{ display: 'grid', gap: 14 }}>{db.campaigns.filter((c) => c.status !== 'draft' && c.status !== 'review').map((c) => { const m = mode[c.id] || 'random';
      return <div className="card" key={c.id}><div className="row" style={{ justifyContent: 'space-between' }}><div><h3 className="h3" style={{ margin: 0 }}>{c.title}</h3><small className="muted">{soldCount(db, c.id)} de {c.total} números vendidos · apuração prevista {c.drawDate.split('-').reverse().join('/')}</small></div><Pill s={c.status} label={CSTATUS[c.status]} /></div>
        {c.status === 'drawn' ? <div className="row" style={{ marginTop: 14 }}><button className="linkbtn" onClick={() => { if (confirm('Desfazer a apuração e reabrir a campanha?')) undoDraw(c.id); }}>Desfazer apuração</button></div>
        : <div className="row" style={{ marginTop: 14 }}><label className="check"><input type="radio" checked={m === 'random'} onChange={() => setMode({ ...mode, [c.id]: 'random' })} /> Sorteio aleatório (demo)</label><label className="check"><input type="radio" checked={m === 'manual'} onChange={() => setMode({ ...mode, [c.id]: 'manual' })} /> Informar número</label>{m === 'manual' && <input type="number" style={{ width: 110 }} placeholder="Nº" value={val[c.id] || ''} onChange={(e) => setVal({ ...val, [c.id]: e.target.value })} />}
          <button className="button button-small" onClick={() => setErr({ ...err, [c.id]: drawWinner(c.id, m, Number(val[c.id])) || '' })}>Realizar apuração</button>{err[c.id] && <span className="notice bad">{err[c.id]}</span>}</div>}
      </div>; })}</div>
  </Guard>;
}
