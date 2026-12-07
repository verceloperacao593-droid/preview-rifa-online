'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ChevronRight, CircleHelp, Ticket, Trophy, Zap } from 'lucide-react';
import { Shell } from '../components/Chrome';
import { useDB, soldCount, maskName, pad, brl } from '../lib/store';

const FAQ: [string, string][] = [
  ['Como acessar minhas compras?', 'Toque em “Meus números” no menu e informe seu CPF, e-mail ou o código do pedido. Você vê seus números, o status do pagamento e se foi premiado.'],
  ['Como envio o comprovante?', 'Não precisa. O pagamento por PIX é confirmado automaticamente pelo sistema. Nesta demonstração, use o botão “Simular pagamento” no checkout.'],
  ['Como é o processo do sorteio?', 'Cada campanha mostra a data de apuração. O resultado e o ganhador ficam publicados na própria página da campanha.'],
  ['Esta plataforma é real?', 'Não. É um protótipo com dados fictícios para demonstração. Nenhum valor é cobrado e nenhum prêmio é entregue.'],
];
const STEPS: [string, string][] = [
  ['Escolha a campanha', 'Veja o prêmio, o valor do número e o quanto já foi vendido.'],
  ['Selecione seus números', 'Toque em um pacote rápido ou escolha manualmente na grade.'],
  ['Pague e acompanhe', 'Pague no PIX e consulte seus números a qualquer momento.'],
];

export default function Home() {
  const db = useDB(); const [open, setOpen] = useState<number | null>(null);
  const list = db.campaigns.filter((c) => ['approved', 'paused', 'drawn'].includes(c.status));
  const live = list.filter((c) => c.status === 'approved').length;
  const sold = list.reduce((s, c) => s + soldCount(db, c.id), 0);
  const winners = db.campaigns.filter((c) => c.winner).length;
  return (
    <Shell>
      <section className="hx">
        <span className="live"><i /> {live} campanha{live === 1 ? '' : 's'} no ar</span>
        <h1>Escolha seus números. <em>Concorra hoje.</em></h1>
        <p>Prêmios incríveis, pagamento rápido no PIX e resultado transparente, direto no seu celular.</p>
        <a className="button" href="#campanhas">Ver campanhas <ArrowRight size={18} /></a>
        <div className="stats">
          <div className="stat"><b>{live}</b><small>no ar</small></div>
          <div className="stat"><b>{sold}</b><small>números vendidos</small></div>
          <div className="stat"><b>{winners}</b><small>ganhadores</small></div>
        </div>
      </section>

      <section className="sec" id="campanhas">
        <h2 className="sec-title"><Zap size={22} /> Campanhas <small>Escolha sua sorte</small></h2>
        {list.map((c) => {
          const s = soldCount(db, c.id); const p = Math.round((s / c.total) * 100);
          return (
            <Link href={`/campanha/${c.slug}`} className="tk" key={c.id}>
              <div className="tk-img" style={{ backgroundImage: `url(${c.image})` }}>
                <span className="tk-tag">{c.status === 'drawn' ? 'ENCERRADA' : c.status === 'paused' ? 'PAUSADA' : p >= 60 ? 'ÚLTIMOS NÚMEROS' : 'DISPONÍVEL'}</span>
                {c.category && <span className="tk-cat">{c.category}</span>}
              </div>
              <div className="tk-body"><h3>{c.title}</h3><p>{c.status === 'drawn' && c.winner ? `Resultado: Nº ${pad(c.winner.number, c.total)} · ${maskName(c.winner.name)}` : (c.subtitle || 'Participe e concorra!')}</p></div>
              <div className="tk-cut" />
              <div className="tk-foot">
                <div className="tk-price"><div><small>número a partir de</small><b>{brl(c.price)}</b></div><span>{s}/{c.total} · <b>{p}%</b></span></div>
                <div className="progress"><span style={{ width: p + '%' }} /></div>
                <span className="cta">{c.status === 'drawn' ? <><Trophy size={18} /> VER RESULTADO</> : <><Ticket size={18} /> QUERO PARTICIPAR</>}</span>
              </div>
            </Link>
          );
        })}
      </section>

      <section className="sec">
        <h2 className="sec-title">Como funciona</h2>
        <div className="steps">{STEPS.map(([t, d], i) => <div className="step" key={t}><i>{i + 1}</i><div><b>{t}</b><span>{d}</span></div></div>)}</div>
      </section>

      <section className="sec">
        <h2 className="sec-title"><CircleHelp size={22} /> Perguntas frequentes</h2>
        {FAQ.map(([q, a], i) => <div className={'faq' + (open === i ? ' open' : '')} key={q}><button onClick={() => setOpen(open === i ? null : i)}><ChevronRight size={15} /> {q}</button>{open === i && <p>{a}</p>}</div>)}
      </section>
    </Shell>
  );
}
