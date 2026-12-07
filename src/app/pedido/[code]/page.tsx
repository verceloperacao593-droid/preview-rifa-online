'use client';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { CheckCircle2, Copy, CreditCard, QrCode, Trophy } from 'lucide-react';
import { Shell } from '../../../components/Chrome';
import { Pill, ORDER_LABEL } from '../../../components/ui';
import { useDB, effStatus, payOrder, pad, brl, dt, rng, EXP } from '../../../lib/store';

function QR({ seed }: { seed: string }) {
  let h = 7; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const r = rng(h); const N = 25; const cells: React.ReactNode[] = [];
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
  const fin = (x: number, y: number) => { const a = x % 18, b = y % 18; const m = Math.max(Math.abs(a - 3), Math.abs(b - 3)); return m === 3 || m <= 1; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const on = finder(x, y) ? fin(x, y) : r() > 0.52; if (on) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />); }
  return <svg viewBox="-1 -1 27 27" className="qr"><rect x="-1" y="-1" width="27" height="27" fill="#fff" /><g fill="#111">{cells}</g></svg>;
}

export default function Pedido() {
  const { code } = useParams<{ code: string }>();
  const db = useDB(); const o = db.orders.find((x) => x.code === code); const c = o && db.campaigns.find((x) => x.id === o.campaignId);
  const [now, setNow] = useState(Date.now()); const [m, setM] = useState<'pix' | 'card'>('pix'); const [busy, setBusy] = useState(false); const [copied, setCopied] = useState(false);
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  if (!o || !c) return <Shell><div className="wrap page"><h2>Pedido não encontrado</h2><Link className="button" href="/consultar">Consultar participação</Link></div></Shell>;
  const st = effStatus(o, now); const left = Math.max(0, o.createdAt + EXP - now);
  const mm = String(Math.floor(left / 60000)).padStart(2, '0') + ':' + String(Math.floor((left % 60000) / 1000)).padStart(2, '0');
  const pay = (method: 'pix' | 'card') => { setBusy(true); setTimeout(() => { payOrder(o.code, method); setBusy(false); }, method === 'card' ? 1800 : 900); };
  const pixCode = `NUMERA-DEMO-NAO-PAGUE-${o.code}-${o.total.toFixed(2)}`;
  const won = c.winner && c.winner.orderId === o.id;
  const Nums = () => <div className="chips">{o.numbers.map((n) => <span className={'chip' + (won && c.winner!.number === n ? ' win' : '')} key={n}>{pad(n, c.total)}</span>)}</div>;

  return (
    <Shell><div className="wrap page" style={{ maxWidth: 880 }}>
      <div className="crumb"><Link href={`/campanha/${c.slug}`}>← {c.title}</Link></div>

      {st === 'paid' && <div className="card center">
        <CheckCircle2 size={54} className="gold" /><h2 style={{ fontSize: 34, margin: '14px 0 6px' }}>Participação confirmada!</h2>
        <p className="muted">Pagamento simulado aprovado em {dt(o.paidAt || now)}. Guarde seu código: <b className="gold">{o.code}</b></p>
        <Nums />{won && <div className="winner" style={{ justifyContent: 'center' }}><Trophy /><b>Este pedido tem o número premiado!</b></div>}
        <dl className="dl" style={{ textAlign: 'left', maxWidth: 420, margin: '22px auto' }}><dt>Campanha</dt><dd>{c.title}</dd><dt>Participante</dt><dd>{o.name}</dd><dt>E-mail</dt><dd>{o.email}</dd><dt>Valor</dt><dd>{brl(o.total)} ({o.method === 'pix' ? 'PIX' : 'Cartão'})</dd></dl>
        <div className="row" style={{ justifyContent: 'center' }}><Link className="button" href="/consultar">Consultar participação</Link><button className="filter" onClick={() => window.print()}>Imprimir comprovante</button><Link className="filter" href="/">Início</Link></div>
      </div>}

      {st === 'expired' && <div className="card center"><h2 style={{ fontSize: 30 }}>Reserva expirada</h2><p className="muted">O prazo de 10 minutos terminou e os números voltaram a ficar disponíveis.</p><Link className="button" href={`/campanha/${c.slug}`}>Escolher números novamente</Link></div>}
      {st === 'refunded' && <div className="card center"><h2 style={{ fontSize: 30 }}>Pedido estornado</h2><p className="muted">Este pedido foi cancelado pela organização e os números foram liberados.</p><Link className="button" href="/">Voltar</Link></div>}

      {st === 'pending' && <div className="two" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
        <div className="card">
          <div className="notice">⚠ Checkout fictício: nenhum valor é cobrado e nenhum dado de cartão é enviado.</div>
          <div className="tabs" style={{ marginTop: 18 }}><button className={'tab' + (m === 'pix' ? ' on' : '')} onClick={() => setM('pix')}><QrCode size={13} /> PIX</button><button className={'tab' + (m === 'card' ? ' on' : '')} onClick={() => setM('card')}><CreditCard size={13} /> Cartão</button></div>
          {m === 'pix' ? <div className="center">
            <QR seed={o.code} /><p className="muted" style={{ fontSize: 11 }}>QR Code ilustrativo — não pagável</p>
            <div className="copybox"><span>{pixCode}</span><button onClick={() => { navigator.clipboard?.writeText(pixCode); setCopied(true); setTimeout(() => setCopied(false), 1500); }}><Copy size={14} /> {copied ? 'Copiado' : 'Copiar'}</button></div>
            <button className="button" disabled={busy} onClick={() => pay('pix')} style={{ marginTop: 16, width: '100%' }}>{busy ? 'Confirmando…' : 'Simular pagamento PIX aprovado'}</button>
          </div> : <form className="form" onSubmit={(e) => { e.preventDefault(); pay('card'); }}>
            <input defaultValue="4242 4242 4242 4242" aria-label="Número do cartão" /><input defaultValue={o.name.toUpperCase()} aria-label="Nome no cartão" />
            <div className="row"><input defaultValue="12/30" aria-label="Validade" /><input defaultValue="123" aria-label="CVV" /></div>
            <select defaultValue="1"><option value="1">1x de {brl(o.total)} sem juros</option><option value="2">2x de {brl(o.total / 2)} sem juros</option></select>
            <button className="button" disabled={busy} type="submit">{busy ? 'Processando…' : `Pagar ${brl(o.total)} (simulado)`}</button>
          </form>}
        </div>
        <div className="card"><div className="campaign-category">RESUMO DO PEDIDO</div><h3 className="h3">{c.title}</h3><Nums /><dl className="dl"><dt>Pedido</dt><dd>{o.code}</dd><dt>Participante</dt><dd>{o.name}</dd><dt>Total</dt><dd className="gold">{brl(o.total)}</dd><dt>Reserva expira em</dt><dd><Pill s="pending" label={mm} /></dd></dl></div>
      </div>}
      <p style={{ marginTop: 20 }}><Pill s={st} label={ORDER_LABEL[st]} /></p>
    </div></Shell>
  );
}
