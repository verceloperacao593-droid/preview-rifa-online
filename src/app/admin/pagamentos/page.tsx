'use client';
import { useState } from 'react';
import { Guard, Pill, ORDER_LABEL } from '../../../components/ui';
import { useDB, effStatus, payOrder, refundOrder, brl, dt } from '../../../lib/store';

export default function Pagamentos() {
  const db = useDB(); const [f, setF] = useState('all');
  const rows = db.orders.map((o) => ({ o, st: effStatus(o) })); const sum = (s: string) => rows.filter((r) => r.st === s).reduce((a, r) => a + r.o.total, 0);
  return <Guard perm="pagamentos">
    <h1 className="h1">Pagamentos</h1>
    <div className="kpis">{[['Recebido', brl(sum('paid'))], ['Aguardando', brl(sum('pending'))], ['Expirado', brl(sum('expired'))], ['Estornado', brl(sum('refunded'))]].map(([l, v]) => <div className="kpi" key={l}><small>{l}</small><b>{v}</b></div>)}</div>
    <div className="tabs">{[['all', 'Todos'], ['paid', 'Pagos'], ['pending', 'Aguardando'], ['expired', 'Expirados'], ['refunded', 'Estornados']].map(([k, l]) => <button key={k} className={'tab' + (f === k ? ' on' : '')} onClick={() => setF(k)}>{l}</button>)}</div>
    <div className="tablewrap"><table className="table"><thead><tr><th>Pedido</th><th>Data</th><th>Participante</th><th>Campanha</th><th>Método</th><th>Valor</th><th>Status</th><th /></tr></thead><tbody>
      {rows.filter((r) => f === 'all' || r.st === f).map(({ o, st }) => <tr key={o.id}><td><b>{o.code}</b></td><td>{dt(o.createdAt)}</td><td>{o.name}</td><td>{db.campaigns.find((c) => c.id === o.campaignId)?.title}</td><td>{o.method === 'pix' ? 'PIX' : 'Cartão'}</td><td>{brl(o.total)}</td><td><Pill s={st} label={ORDER_LABEL[st]} /></td>
        <td className="acts">{st === 'pending' && <button className="linkbtn" onClick={() => payOrder(o.code, o.method)}>Confirmar pagamento</button>}{st === 'paid' && <button className="linkbtn" onClick={() => { if (confirm('Estornar e liberar os números?')) refundOrder(o.code); }}>Estornar</button>}</td></tr>)}
    </tbody></table></div>
  </Guard>;
}
