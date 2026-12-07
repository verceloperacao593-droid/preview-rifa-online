'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Guard, Modal, Pill } from '../../../components/ui';
import { useDB, soldCount, saveCampaign, deleteCampaign, CSTATUS, brl, type Campaign, type CStatus } from '../../../lib/store';

const blank = (): Campaign => ({ id: 'c' + Date.now(), slug: '', title: '', subtitle: '', category: 'Geral', description: '', image: '', prizes: [], price: 5, total: 100, status: 'draft', authNumber: '', legalBasis: '', rules: '', drawDate: '2027-03-01' });
const toText = (c: Campaign) => c.prizes.map((p) => [p.name, p.desc, p.image].join(' | ')).join('\n');
const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function Campanhas() {
  const db = useDB(); const [ed, setEd] = useState<Campaign | null>(null); const [pz, setPz] = useState(''); const [err, setErr] = useState('');
  const edit = (c: Campaign) => { setEd({ ...c }); setPz(toText(c)); setErr(''); };
  const save = (e: React.FormEvent) => {
    e.preventDefault(); if (!ed) return;
    const slug = slugify(ed.slug || ed.title);
    if (db.campaigns.some((c) => c.slug === slug && c.id !== ed.id)) return setErr('Já existe uma campanha com esse endereço (slug).');
    const maxSold = Math.max(0, ...db.orders.filter((o) => o.campaignId === ed.id && o.status !== 'refunded').flatMap((o) => o.numbers));
    if (Number(ed.total) < maxSold) return setErr(`Já existem números vendidos até ${maxSold}; o total não pode ser menor.`);
    const prizes = pz.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((p) => p[0]).map((p) => ({ name: p[0], desc: p[1] || '', image: p[2] || ed.image }));
    saveCampaign({ ...ed, slug, prizes, price: Number(ed.price), total: Number(ed.total), image: ed.image || 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=1200&q=80' }); setEd(null);
  };
  const set = (k: keyof Campaign, v: any) => setEd((x) => (x ? { ...x, [k]: v } : x));
  return <Guard perm="campanhas">
    <div className="row" style={{ justifyContent: 'space-between' }}><h1 className="h1">Campanhas</h1><button className="button button-small" onClick={() => edit(blank())}><Plus size={14} /> Nova campanha</button></div>
    <div className="tablewrap"><table className="table"><thead><tr><th>Campanha</th><th>Status</th><th>Vendidos</th><th>Preço</th><th>Autorização</th><th /></tr></thead><tbody>
      {db.campaigns.map((c) => <tr key={c.id}><td><b>{c.title}</b><br /><small className="muted">/{c.slug}</small></td><td><Pill s={c.status} label={CSTATUS[c.status]} /></td><td>{soldCount(db, c.id)}/{c.total}</td><td>{brl(c.price)}</td><td>{c.authNumber || '—'}</td>
        <td className="acts"><Link className="linkbtn" href={`/campanha/${c.slug}`}>Ver</Link><button className="linkbtn" onClick={() => edit(c)}><Pencil size={12} /> Editar</button><button className="linkbtn" onClick={() => { if (db.orders.some((o) => o.campaignId === c.id)) alert('Esta campanha tem pedidos. Pause ou encerre em vez de excluir.'); else if (confirm('Excluir campanha?')) deleteCampaign(c.id); }}><Trash2 size={12} /></button></td></tr>)}
    </tbody></table></div>
    {ed && <Modal wide onClose={() => setEd(null)}>
      <h2 style={{ fontSize: 28, margin: '0 0 16px' }}>{db.campaigns.some((c) => c.id === ed.id) ? 'Editar campanha' : 'Nova campanha'}</h2>
      <form className="form" onSubmit={save}>
        <div className="row2"><label>Título<input required value={ed.title} onChange={(e) => set('title', e.target.value)} /></label><label>Endereço (slug)<input placeholder="gerado do título" value={ed.slug} onChange={(e) => set('slug', e.target.value)} /></label></div>
        <label>Subtítulo<input value={ed.subtitle} onChange={(e) => set('subtitle', e.target.value)} /></label>
        <div className="row2"><label>Categoria<input value={ed.category} onChange={(e) => set('category', e.target.value)} /></label><label>Status<select value={ed.status} onChange={(e) => set('status', e.target.value as CStatus)}>{Object.entries(CSTATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label></div>
        <div className="row2"><label>Preço por número (R$)<input type="number" min="1" step="0.5" required value={ed.price} onChange={(e) => set('price', e.target.value)} /></label><label>Total de números<input type="number" min="10" max="1000" required value={ed.total} onChange={(e) => set('total', e.target.value)} /></label></div>
        <label>Descrição<textarea rows={2} value={ed.description} onChange={(e) => set('description', e.target.value)} /></label>
        <label>URL da imagem de capa<input value={ed.image} onChange={(e) => set('image', e.target.value)} /></label>
        <label>Prêmios (um por linha: Nome | Descrição | URL da imagem)<textarea rows={3} value={pz} onChange={(e) => setPz(e.target.value)} /></label>
        <div className="row2"><label>Nº da autorização<input value={ed.authNumber} onChange={(e) => set('authNumber', e.target.value)} /></label><label>Data da apuração<input type="date" value={ed.drawDate} onChange={(e) => set('drawDate', e.target.value)} /></label></div>
        <label>Base legal<input value={ed.legalBasis} onChange={(e) => set('legalBasis', e.target.value)} /></label>
        <label>Regulamento (separe parágrafos com linha em branco)<textarea rows={4} value={ed.rules} onChange={(e) => set('rules', e.target.value)} /></label>
        {err && <div className="notice bad">{err}</div>}
        <button className="button" type="submit">Salvar campanha</button>
      </form>
    </Modal>}
  </Guard>;
}
