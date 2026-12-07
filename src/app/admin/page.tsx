'use client';
import { Download } from 'lucide-react';
import { useState } from 'react';
import { Guard } from '../../components/ui';
import { useDB, effStatus, soldCount, brl } from '../../lib/store';

export default function Relatorios() {
  const db = useDB(); const [cid, setCid] = useState('all');
  const os = db.orders.filter((o) => cid === 'all' || o.campaignId === cid);
  const paid = os.filter((o) => effStatus(o) === 'paid'); const pend = os.filter((o) => effStatus(o) === 'pending');
  const rev = paid.reduce((s, o) => s + o.total, 0); const nums = paid.reduce((s, o) => s + o.numbers.length, 0);
  const people = new Set(paid.map((o) => o.cpf)).size; const pix = paid.filter((o) => o.method === 'pix').length;
  const byDay: Record<string, number> = {}; paid.forEach((o) => { const k = new Date(o.paidAt || o.createdAt).toISOString().slice(0, 10); byDay[k] = (byDay[k] || 0) + o.total; });
  const days = Object.entries(byDay).sort().slice(-12); const max = Math.max(1, ...days.map(([, v]) => v));
  const csv = () => { const rows = [['codigo', 'campanha', 'nome', 'email', 'numeros', 'valor', 'metodo', 'status']].concat(os.map((o) => [o.code, db.campaigns.find((c) => c.id === o.campaignId)?.title || '', o.name, o.email, o.numbers.join(' '), String(o.total), o.method, effStatus(o)]));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((x) => `"${x}"`).join(';')).join('\n')], { type: 'text/csv' })); a.download = 'relatorio-demo.csv'; a.click(); };
  return <Guard perm="relatorios">
    <div className="row" style={{ justifyContent: 'space-between' }}><h1 className="h1">Visão geral e relatórios</h1><div className="row"><select value={cid} onChange={(e) => setCid(e.target.value)}><option value="all">Todas as campanhas</option>{db.campaigns.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select><button className="filter" onClick={csv}><Download size={12} /> Exportar CSV</button></div></div>
    <div className="kpis">{[['Receita confirmada', brl(rev)], ['Pedidos pagos', paid.length], ['Aguardando pagamento', pend.length], ['Números vendidos', nums], ['Participantes únicos', people], ['Ticket médio', brl(paid.length ? rev / paid.length : 0)]].map(([l, v]) => <div className="kpi" key={l as string}><small>{l}</small><b>{v}</b></div>)}</div>
    <div className="two">
      <div className="card"><h3 className="h3">Receita por dia</h3><div className="bars">{days.map(([d, v]) => <div key={d} title={brl(v)}><span style={{ height: (v / max) * 100 + '%' }} /><small>{d.slice(8)}/{d.slice(5, 7)}</small></div>)}</div></div>
      <div className="card"><h3 className="h3">Ocupação por campanha</h3>{db.campaigns.filter((c) => c.status !== 'draft').map((c) => { const s = soldCount(db, c.id); const p = Math.round((s / c.total) * 100); return <div key={c.id} style={{ marginBottom: 14 }}><div className="progress-label"><span>{c.title}</span><b>{s}/{c.total} · {p}%</b></div><div className="progress"><span style={{ width: p + '%' }} /></div></div>; })}<p className="muted" style={{ fontSize: 12 }}>PIX: {pix} pedidos · Cartão: {paid.length - pix} pedidos</p></div>
    </div>
  </Guard>;
}
