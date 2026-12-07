'use client';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, CalendarDays, Minus, Plus, Trophy } from 'lucide-react';
import { Shell } from '../../../components/Chrome';
import { Modal } from '../../../components/ui';
import { useDB, takenMap, createOrder, effStatus, calc, TIERS, pad, brl, maskCpf, maskName } from '../../../lib/store';

const OPTS = [5, 10, 20, 50, 100, 200, 300];

export default function Campanha() {
  const { slug } = useParams<{ slug: string }>();
  const db = useDB(); const router = useRouter();
  const c = db.campaigns.find((x) => x.slug === slug && ['approved', 'paused', 'drawn', 'closed'].includes(x.status));
  const [sel, setSel] = useState<number[]>([]); const [only, setOnly] = useState(false); const [more, setMore] = useState(false);
  const [open, setOpen] = useState(false); const [err, setErr] = useState('');
  const [f, setF] = useState({ name: '', cpf: '', email: '', phone: '', ok: false });
  const taken = useMemo(() => (c ? takenMap(db, c.id) : new Map<number, string>()), [db, c]);

  if (!c) return <Shell><div className="page"><h2>Campanha não encontrada</h2><Link className="button" href="/">Voltar à home</Link></div></Shell>;
  const live = c.status === 'approved';
  const nums = Array.from({ length: c.total }, (_, i) => i + 1); const free = nums.filter((n) => !taken.has(n));
  const paidN = Array.from(taken.values()).filter((v) => v === 'paid').length; const pct = Math.round((paidN / c.total) * 100);
  const q = calc(c.price, sel.length);
  const opts = OPTS.filter((o) => o <= free.length).slice(0, 6); const pop = opts[Math.min(2, opts.length - 1)];
  const add = (n: number) => { const pool = free.filter((x) => !sel.includes(x)); const pick: number[] = []; while (pick.length < n && pool.length) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); setSel((s) => [...s, ...pick]); };
  const setQty = (n: number) => { n = Math.max(0, Math.min(n, free.length)); if (n > sel.length) add(n - sel.length); else setSel((s) => s.slice(0, n)); };
  const toggle = (n: number) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n]));
  const buyTier = (m: number) => { const pool = [...free]; const pick: number[] = []; while (pick.length < m) pick.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]); setSel(pick); setErr(''); setOpen(true); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (f.cpf.replace(/\D/g, '').length !== 11) return setErr('Informe um CPF com 11 dígitos (pode ser fictício).');
    const r = createOrder(c.id, sel, { name: f.name.trim(), cpf: maskCpf(f.cpf), email: f.email.trim().toLowerCase(), phone: f.phone });
    if (r.error) { setErr(r.error); setSel((s) => s.filter((n) => !r.bad!.includes(n))); return; }
    router.push('/pedido/' + r.code);
  };
  const inst = (c.instant || []).map((i) => ({ ...i, t: taken.get(i.number), w: db.orders.find((o) => o.campaignId === c.id && effStatus(o) === 'paid' && o.numbers.includes(i.number)) }));
  const won = inst.filter((i) => i.w).length;
  const rank = Object.values(db.orders.filter((o) => o.campaignId === c.id && effStatus(o) === 'paid').reduce((a, o) => { (a[o.cpf] = a[o.cpf] || { name: o.name, n: 0 }).n += o.numbers.length; return a; }, {} as Record<string, { name: string; n: number }>)).sort((a, b) => b.n - a.n).slice(0, 3);
  const medal = ['1º Lugar', '2º Lugar', '3º Lugar'];

  return (
    <Shell>
      <div className="cp-hero" style={{ backgroundImage: `url(${c.image})` }}><div className="camp-cap"><b>{c.title}</b><small>PARTICIPE E CONCORRA!</small></div></div>
      <div className="cp">
        <div className="price-tag">por apenas <b>{brl(c.price)}</b></div>
        <p className="muted small">{c.description}</p>
        <div className="progress-label"><span>{paidN} vendidos · {free.length} livres</span><b>{pct}%</b></div><div className="progress"><span style={{ width: pct + '%' }} /></div>

        {c.status === 'drawn' && c.winner && <div className="winner"><Trophy /><div><small>CAMPANHA APURADA</small><b>Número {pad(c.winner.number, c.total)} — {c.winner.orderId ? maskName(c.winner.name) : c.winner.name}</b><small>{c.winner.mode}</small></div></div>}
        {c.status === 'paused' && <div className="notice">Esta campanha está pausada. Novas participações estão indisponíveis.</div>}

        {live && <>
          {opts.length ? <div className="quick">{opts.map((o) => <button key={o} className={'q' + (o === pop ? ' pop' : '')} onClick={() => add(o)}>{o === pop && <i>Mais popular</i>}<b>+{o}</b><small>SELECIONAR</small></button>)}</div> : <div className="notice">Todos os números foram vendidos ou reservados.</div>}
          <div className="buy">
            <div className="stepper"><button aria-label="Diminuir" onClick={() => setQty(sel.length - 1)}><Minus size={18} /></button><input inputMode="numeric" aria-label="Quantidade" value={sel.length} onChange={(e) => setQty(parseInt(e.target.value.replace(/\D/g, '')) || 0)} /><button aria-label="Aumentar" onClick={() => setQty(sel.length + 1)}><Plus size={18} /></button></div>
            <button className="go" disabled={!sel.length} onClick={() => { setErr(''); setOpen(true); }}><span><ArrowRight size={18} /></span><div><b>Participar</b><small>{brl(q.total)}{q.off > 0 && ` (-${Math.round(q.off * 100)}%)`}</small></div></button>
          </div>

          <h3 className="sec-sub">📣 Promoção <small>Compre mais barato!</small></h3>
          <div className="promo">{TIERS.map((t) => { const p = calc(c.price, t.min); const ok = free.length >= t.min;
            return <div className="promo-card" key={t.min}><b>{t.min} números</b><span>por {brl(p.total)}</span><em>-{Math.round(t.off * 100)}% · TEMPO LIMITADO</em><button disabled={!ok} onClick={() => buyTier(t.min)}>{ok ? 'COMPRAR' : 'INDISPONÍVEL'}</button></div>; })}</div>
        </>}

        <div className="extract">A extração do sorteio será através da(o):<b><i className="dot" /> Loteria Federal <small>(fictício)</small></b><span><CalendarDays size={13} /> Apuração prevista: {c.drawDate.split('-').reverse().join('/')}</span></div>

        {inst.length > 0 && <>
          <h3 className="sec-sub"><Trophy size={22} /> Títulos Premiados <span className="count">{won}/{inst.length}</span></h3>
          <div className="tp">{(more ? inst : inst.slice(0, 5)).map((i) => <div className={'tp-row' + (i.w ? ' won' : '')} key={i.number}><span className="tp-n">{pad(i.number, c.total)}</span><span>{i.prize}</span><b>{i.w ? maskName(i.w.name) : i.t === 'reserved' ? 'Reservado' : 'Disponível'}</b></div>)}</div>
          {inst.length > 5 && <button className="more" onClick={() => setMore(!more)}>{more ? '− MOSTRAR MENOS' : '⊕ MOSTRAR MAIS'}</button>}
        </>}

        {rank.length > 0 && <div className="rank"><h3>Ranking de Compradores!</h3><p>Quem mais compra números nesta campanha</p><div className="podium">{rank.map((r, i) => <div className={'pod p' + (i + 1)} key={i}><div className="pod-h">🏅 {medal[i]}</div><div className="pod-b"><b>{maskName(r.name).toUpperCase()}</b><small>{r.n} bilhetes</small></div></div>)}</div></div>}

        <details className="acc"><summary>🔢 Escolher números manualmente</summary>
          <div className="legend"><span><i style={{ background: 'var(--panel)' }} />Livre</span><span><i style={{ background: 'var(--gold)' }} />Seu</span><span><i style={{ background: '#dbe6fb', borderStyle: 'dashed' }} />Reservado</span><span><i style={{ background: '#cfd8e6' }} />Vendido</span></div>
          {live && <div className="tools"><button className={'filter' + (only ? ' active' : '')} onClick={() => setOnly(!only)}>Só livres</button><button className="filter" onClick={() => setSel([])}>Limpar seleção</button></div>}
          <div className="nums">{nums.filter((n) => !only || !taken.has(n)).map((n) => { const t = taken.get(n); return <button key={n} disabled={!live || !!t} onClick={() => toggle(n)} className={'num' + (sel.includes(n) ? ' sel' : '') + (t ? ' ' + t : '')}>{pad(n, c.total)}</button>; })}</div>
        </details>

        <details className="acc"><summary>🎁 Prêmios</summary>
          <div className="prizes">{c.prizes.length ? c.prizes.map((p, i) => <div className="prize" key={i}><div className="prize-img" style={{ backgroundImage: `url(${p.image})` }} /><div className="campaign-category">{i === 0 ? 'PRÊMIO PRINCIPAL' : `PRÊMIO ${i + 1}`}</div><h3 className="h3">{p.name}</h3><p className="muted small">{p.desc}</p></div>) : <p className="muted">Prêmios ainda não cadastrados.</p>}</div>
        </details>

        <details className="acc"><summary>📄 Regulamento e autorização</summary>
          <div className="badges"><span className="badge"><BadgeCheck size={13} /> Autorização {c.authNumber || 'pendente'}</span></div>
          <dl className="dl"><dt>Base legal</dt><dd>{c.legalBasis || 'Pendente'}</dd><dt>Apuração</dt><dd>{c.drawDate.split('-').reverse().join('/')}</dd><dt>Organizador</dt><dd>NÚMERA Demonstração Ltda. (fictício)</dd></dl>
          {c.rules.split('\n\n').map((p, i) => <p key={i} className="muted small">{p}</p>)}
        </details>
      </div>

      {sel.length > 0 && live && <div className="sticky"><div className="sticky-in"><div><b>{sel.length} número(s)</b><br /><small className="muted">{[...sel].sort((a, b) => a - b).slice(0, 8).map((n) => pad(n, c.total)).join(', ')}{sel.length > 8 && '…'}</small></div><div className="row"><b className="gold" style={{ fontSize: 18 }}>{brl(q.total)}</b><button className="button button-small" onClick={() => { setErr(''); setOpen(true); }}>Participar</button></div></div></div>}

      {open && <Modal onClose={() => setOpen(false)}>
        <div className="eyebrow"><span className="eyebrow-line" /> IDENTIFICAÇÃO</div><h2 style={{ fontSize: 26, margin: '14px 0 6px' }}>Seus dados</h2>
        <p className="muted small">{sel.length} número(s) · <b>{brl(q.total)}</b>{q.off > 0 && ` (desconto de ${Math.round(q.off * 100)}%)`}. Reservados por 10 minutos. Use dados fictícios.</p>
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
