'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { BadgeCheck, CalendarDays, Shuffle, Trophy } from 'lucide-react';
import { Shell } from '../../../components/Chrome';
import { Modal } from '../../../components/ui';
import { useDB, takenMap, createOrder, pad, brl, maskCpf, maskName } from '../../../lib/store';

export default function Campanha() {
  const { slug } = useParams<{ slug: string }>();
  const db = useDB(); const router = useRouter();
  const c = db.campaigns.find((x) => x.slug === slug && ['approved', 'paused', 'drawn', 'closed'].includes(x.status));
  const [tab, setTab] = useState('n'); const [sel, setSel] = useState<number[]>([]); const [only, setOnly] = useState(false);
  const [open, setOpen] = useState(false); const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', cpf: '', email: '', phone: '', ok: false });
  const taken = useMemo(() => (c ? takenMap(db, c.id) : new Map<number, string>()), [db, c]);

  if (!c) return <Shell><div className="wrap page"><h2>Campanha não encontrada</h2><Link className="button" href="/">Voltar à home</Link></div></Shell>;
  const live = c.status === 'approved';
  const paidN = Array.from(taken.values()).filter((v) => v === 'paid').length;
  const resN = taken.size - paidN; const pct = Math.round((paidN / c.total) * 100);
  const nums = Array.from({ length: c.total }, (_, i) => i + 1);
  const free = nums.filter((n) => !taken.has(n));
  const toggle = (n: number) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const rand = (q: number) => { const pool = free.filter((n) => !sel.includes(n)); const pick: number[] = []; while (pick.length < q && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); setSel((s) => [...s, ...pick]); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (f.cpf.replace(/\D/g, '').length !== 11) return setErr('Informe um CPF com 11 dígitos (pode ser fictício).');
    const r = createOrder(c.id, sel, { name: f.name.trim(), cpf: maskCpf(f.cpf), email: f.email.trim().toLowerCase(), phone: f.phone });
    if (r.error) { setErr(r.error); setSel((s) => s.filter((n) => !r.bad!.includes(n))); return; }
    router.push('/pedido/' + r.code);
  };

  return (
    <Shell>
      <div className="wrap page">
        <div className="crumb"><Link href="/">Início</Link> / <Link href="/#campanhas">Campanhas</Link> / <span>{c.title}</span></div>
        <div className="c-hero">
          <div className="c-hero-img" style={{ backgroundImage: `url(${c.image})` }} />
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> {c.category.toUpperCase()}</div>
            <h1 style={{ fontSize: 'clamp(32px,4vw,50px)', margin: '16px 0 10px' }}>{c.title}</h1>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.8 }}>{c.description}</p>
            <div className="badges"><span className="badge gold">{brl(c.price)} por número</span><span className="badge"><BadgeCheck size={13} /> Autorização {c.authNumber || '—'}</span><span className="badge"><CalendarDays size={13} /> Apuração: {c.drawDate.split('-').reverse().join('/')}</span></div>
            <div className="progress-label" style={{ marginTop: 26 }}><span>{paidN} vendidos · {resN} reservados · {free.length} livres</span><b>{pct}%</b></div><div className="progress"><span style={{ width: pct + '%' }} /></div>
            {c.status === 'drawn' && c.winner && <div className="winner"><Trophy /><div><small>CAMPANHA APURADA</small><b>Número {pad(c.winner.number, c.total)} — {c.winner.orderId ? maskName(c.winner.name) : c.winner.name}</b><small>{c.winner.mode}</small></div></div>}
            {c.status === 'paused' && <div className="notice">Esta campanha está pausada. Novas participações estão indisponíveis.</div>}
          </div>
        </div>

        <div className="tabs">{[['n', 'Escolher números'], ['p', 'Prêmios'], ['r', 'Regulamento e autorização']].map(([k, l]) => <button key={k} className={'tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}</div>

        {tab === 'n' && <>
          <div className="legend"><span><i style={{ background: 'var(--panel)' }} />Disponível</span><span><i style={{ background: 'var(--gold)' }} />Selecionado</span><span><i style={{ background: '#2b2417', borderStyle: 'dashed' }} />Reservado (10 min)</span><span><i style={{ background: '#1d1e1c' }} />Vendido</span></div>
          {live && <div className="tools"><button className="filter" onClick={() => rand(1)}><Shuffle size={12} /> +1 aleatório</button><button className="filter" onClick={() => rand(5)}>+5 aleatórios</button><button className="filter" onClick={() => rand(10)}>+10 aleatórios</button><button className="filter" onClick={() => setSel([])}>Limpar</button><button className={'filter' + (only ? ' active' : '')} onClick={() => setOnly(!only)}>Só disponíveis</button></div>}
          <div className="nums">{nums.filter((n) => !only || !taken.has(n)).map((n) => { const t = taken.get(n); const s = sel.includes(n);
            return <button key={n} disabled={!live || !!t} onClick={() => toggle(n)} className={'num' + (s ? ' sel' : '') + (t ? ' ' + t : '')} title={t === 'paid' ? 'Vendido' : t === 'reserved' ? 'Reservado' : 'Disponível'}>{pad(n, c.total)}</button>; })}</div>
        </>}

        {tab === 'p' && <div className="prizes">{c.prizes.length ? c.prizes.map((p, i) => <div className="card prize" key={i}><div className="prize-img" style={{ backgroundImage: `url(${p.image})` }} /><div className="campaign-category">{i === 0 ? 'PRÊMIO PRINCIPAL' : `PRÊMIO ${i + 1}`}</div><h3 style={{ fontFamily: 'Playfair Display', fontWeight: 500, fontSize: 22, margin: '8px 0' }}>{p.name}</h3><p className="muted" style={{ fontSize: 12, lineHeight: 1.7 }}>{p.desc}</p></div>) : <p className="muted">Prêmios ainda não cadastrados.</p>}</div>}

        {tab === 'r' && <div className="two">
          <div className="card"><div className="campaign-category">AUTORIZAÇÃO</div><h3 className="h3">Informações da autorização</h3><dl className="dl"><dt>Número</dt><dd>{c.authNumber || 'Pendente'}</dd><dt>Base legal</dt><dd>{c.legalBasis || 'Pendente'}</dd><dt>Apuração</dt><dd>{c.drawDate.split('-').reverse().join('/')}</dd><dt>Organizador</dt><dd>NÚMERA Demonstração Ltda. (fictício)</dd></dl><p className="muted" style={{ fontSize: 11 }}>Dados ilustrativos. Em operação real, aqui entram os dados oficiais da autorização.</p></div>
          <div className="card"><div className="campaign-category">REGULAMENTO</div><h3 className="h3">Regras da campanha</h3>{c.rules.split('\n\n').map((p, i) => <p key={i} className="muted" style={{ fontSize: 12.5, lineHeight: 1.8 }}>{p}</p>)}</div>
        </div>}
      </div>

      {sel.length > 0 && live && <div className="sticky"><div className="wrap sticky-in"><div><b>{sel.length} número(s):</b> <span className="muted">{[...sel].sort((a, b) => a - b).map((n) => pad(n, c.total)).join(', ')}</span></div><div style={{ display: 'flex', gap: 16, alignItems: 'center' }}><b className="gold" style={{ fontSize: 20 }}>{brl(sel.length * c.price)}</b><button className="button" onClick={() => { setErr(''); setOpen(true); }}>Participar</button></div></div></div>}

      {open && <Modal onClose={() => setOpen(false)}>
        <div className="eyebrow"><span className="eyebrow-line" /> IDENTIFICAÇÃO</div><h2 style={{ fontSize: 30, margin: '16px 0 6px' }}>Seus dados</h2>
        <p className="muted" style={{ fontSize: 12 }}>{sel.length} número(s) · {brl(sel.length * c.price)}. Os números ficam reservados por 10 minutos. Use dados fictícios.</p>
        <form className="form" onSubmit={submit}>
          <input required placeholder="Nome completo" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          <input required placeholder="CPF (fictício)" inputMode="numeric" value={f.cpf} onChange={(e) => setF({ ...f, cpf: maskCpf(e.target.value) })} />
          <input required type="email" placeholder="E-mail" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
          <input required placeholder="Telefone / WhatsApp" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          <label className="check"><input type="checkbox" required checked={f.ok} onChange={(e) => setF({ ...f, ok: e.target.checked })} /> Li e aceito o regulamento desta campanha.</label>
          {err && <div className="notice bad">{err}</div>}
          <button className="button" type="submit">Reservar e ir para o pagamento</button>
        </form>
      </Modal>}
    </Shell>
  );
}
