'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Search, Trophy } from 'lucide-react';
import { Shell } from '../../components/Chrome';
import { Pill, ORDER_LABEL } from '../../components/ui';
import { useDB, effStatus, pad, brl, dt } from '../../lib/store';

export default function Consultar() {
  const db = useDB(); const [q, setQ] = useState(''); const [term, setTerm] = useState<string | null>(null);
  const norm = (s: string) => s.trim().toLowerCase();
  const digits = (s: string) => s.replace(/\D/g, '');
  const res = term === null ? [] : db.orders.filter((o) => o.code.toLowerCase() === norm(term) || o.email === norm(term) || (digits(term).length >= 11 && digits(o.cpf) === digits(term)));
  const sample = db.orders.find((o) => o.status === 'paid');
  return (
    <Shell><div className="wrap page" style={{ maxWidth: 860 }}>
      <div className="eyebrow"><span className="eyebrow-line" /> ÁREA DO PARTICIPANTE</div>
      <h2 style={{ fontSize: 44, margin: '16px 0 8px' }}>Consultar <em>participação.</em></h2>
      <p className="muted">Informe seu CPF, e-mail ou o código do pedido para ver seus números e o status do pagamento.</p>
      <form className="searchbar" onSubmit={(e) => { e.preventDefault(); setTerm(q); }}><input required placeholder="CPF, e-mail ou código (ex.: NMR-ABC123)" value={q} onChange={(e) => setQ(e.target.value)} /><button className="button" type="submit"><Search size={15} /> Consultar</button></form>
      {sample && term === null && <p className="muted" style={{ fontSize: 12 }}>Para testar, use: <button className="linkbtn" onClick={() => { setQ(sample.email); setTerm(sample.email); }}>{sample.email}</button> ou <button className="linkbtn" onClick={() => { setQ(sample.code); setTerm(sample.code); }}>{sample.code}</button></p>}
      {term !== null && !res.length && <div className="card">Nenhuma participação encontrada para “{term}”.</div>}
      <div style={{ display: 'grid', gap: 14, marginTop: 20 }}>
        {res.map((o) => { const c = db.campaigns.find((x) => x.id === o.campaignId)!; const st = effStatus(o); const won = c.winner && c.winner.orderId === o.id;
          return <div className="card" key={o.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}><div><div className="campaign-category">{o.code} · {dt(o.createdAt)}</div><h3 className="h3">{c.title}</h3></div><Pill s={st} label={ORDER_LABEL[st]} /></div>
            <div className="chips">{o.numbers.map((n) => <span className={'chip' + (won && c.winner!.number === n ? ' win' : '')} key={n}>{pad(n, c.total)}</span>)}</div>
            <div className="row" style={{ justifyContent: 'space-between', marginTop: 12 }}><span className="muted">{o.name} · {brl(o.total)}</span>{won && <span className="winner" style={{ margin: 0, padding: '8px 12px' }}><Trophy size={16} /> Número premiado!</span>}<Link className="text-link" href={`/pedido/${o.code}`}>Ver pedido</Link></div>
          </div>; })}
      </div>
    </div></Shell>
  );
}
