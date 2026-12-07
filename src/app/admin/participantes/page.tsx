'use client';
import { Fragment, useState } from 'react';
import { Guard, Pill, ORDER_LABEL } from '../../../components/ui';
import { useDB, effStatus, refundOrder, hideCpf, pad, brl, dt } from '../../../lib/store';

export default function Participantes() {
  const db = useDB(); const [q, setQ] = useState(''); const [cid, setCid] = useState('all'); const [open, setOpen] = useState<string | null>(null);
  const map = new Map<string, { cpf: string; name: string; email: string; phone: string; orders: typeof db.orders }>();
  db.orders.filter((o) => cid === 'all' || o.campaignId === cid).forEach((o) => { const p = map.get(o.cpf) || { cpf: o.cpf, name: o.name, email: o.email, phone: o.phone, orders: [] }; p.orders.push(o); map.set(o.cpf, p); });
  const list = Array.from(map.values()).filter((p) => !q || (p.name + p.email + p.cpf).toLowerCase().includes(q.toLowerCase()));
  return <Guard perm="participantes">
    <div className="row" style={{ justifyContent: 'space-between' }}><h1 className="h1">Participantes</h1><div className="row"><input placeholder="Buscar nome, e-mail ou CPF" value={q} onChange={(e) => setQ(e.target.value)} /><select value={cid} onChange={(e) => setCid(e.target.value)}><option value="all">Todas as campanhas</option>{db.campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div></div>
    <div className="tablewrap"><table className="table"><thead><tr><th>Nome</th><th>CPF</th><th>E-mail</th><th>Telefone</th><th>Números pagos</th><th>Total pago</th><th /></tr></thead><tbody>
      {list.map((p) => { const paid = p.orders.filter((o) => effStatus(o) === 'paid');
        return <Fragment key={p.cpf}><tr><td><b>{p.name}</b></td><td>{hideCpf(p.cpf)}</td><td>{p.email}</td><td>{p.phone}</td><td>{paid.reduce((s, o) => s + o.numbers.length, 0)}</td><td>{brl(paid.reduce((s, o) => s + o.total, 0))}</td><td><button className="linkbtn" onClick={() => setOpen(open === p.cpf ? null : p.cpf)}>{open === p.cpf ? 'Fechar' : 'Pedidos'}</button></td></tr>
          {open === p.cpf && <tr><td colSpan={7} style={{ background: '#101211' }}>{p.orders.map((o) => { const st = effStatus(o); const c = db.campaigns.find((x) => x.id === o.campaignId)!;
            return <div className="row" key={o.id} style={{ justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--line)' }}><span><b>{o.code}</b> · {c.title} · {dt(o.createdAt)}</span><span className="chips" style={{ margin: 0 }}>{o.numbers.map((n) => <span className="chip" key={n}>{pad(n, c.total)}</span>)}</span><Pill s={st} label={ORDER_LABEL[st]} />{(st === 'paid' || st === 'pending') && <button className="linkbtn" onClick={() => { if (confirm('Cancelar esta participação e liberar os números?')) refundOrder(o.code); }}>Cancelar participação</button>}</div>; })}</td></tr>}</Fragment>; })}
      {!list.length && <tr><td colSpan={7} className="muted">Nenhum participante encontrado.</td></tr>}
    </tbody></table></div>
  </Guard>;
}
