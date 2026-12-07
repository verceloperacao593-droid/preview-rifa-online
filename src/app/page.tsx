'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight, CircleHelp, Gift, ShieldCheck, Trophy } from 'lucide-react';
import { Shell } from '../components/Chrome';
import { useDB, soldCount, brl, maskName } from '../lib/store';

export default function Home() {
  const db = useDB();
  const [active, setActive] = useState('Todas');
  const list = db.campaigns.filter((c) => ['approved', 'paused', 'drawn'].includes(c.status));
  const cats = ['Todas', ...Array.from(new Set(list.map((c) => c.category)))];
  const shown = list.filter((c) => active === 'Todas' || c.category === active);
  return (
    <Shell>
      <section className="hero wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> O EXTRAORDINÁRIO ESTÁ MAIS PERTO</div>
          <h1>Grandes momentos.<br /><em>Novas possibilidades.</em></h1>
          <p className="hero-lead">Escolha sua campanha, selecione seus números e acompanhe tudo com clareza, do regulamento ao resultado.</p>
          <div className="hero-ctas"><a className="button" href="#campanhas">Ver campanhas <ArrowRight size={16} /></a><Link className="text-link" href="/consultar">Consultar minha participação <ArrowUpRight size={15} /></Link></div>
          <div className="hero-proof"><span className="proof-icon"><ShieldCheck size={17} /></span><span><b>Clareza em cada etapa</b><small>Regulamento e autorização sempre acessíveis.</small></span></div>
        </div>
        <div className="hero-art">
          <div className="hero-image" role="img" aria-label="Carro esportivo" /><div className="hero-image-shade" />
          <div className="hero-stamp"><span>CURADORIA</span><b>N° 001</b><small>EXPERIÊNCIAS SELECIONADAS</small></div>
          <div className="hero-caption"><span>01 / 03</span><span>O próximo capítulo é seu.</span></div>
        </div>
        <div className="hero-index">NÚMERA — EST. 2026</div>
      </section>

      <section className="trust-strip"><div className="wrap trust-inner"><span><ShieldCheck /> Transparência como princípio</span><span><Gift /> Campanhas com regulamento</span><span><CircleHelp /> Consulta de participação online</span></div></section>

      <section className="section wrap" id="campanhas">
        <div className="eyebrow"><span className="eyebrow-line" /> SELEÇÃO NÚMERA</div>
        <h2>Campanhas <em>disponíveis.</em></h2>
        <p className="section-desc">Clique em uma campanha para ver prêmios, regulamento e escolher seus números.</p>
        <div className="filters">{cats.map((f) => <button key={f} className={active === f ? 'filter active' : 'filter'} onClick={() => setActive(f)}>{f}</button>)}</div>
        <div className="campaign-grid">
          {shown.map((c, i) => {
            const s = soldCount(db, c.id); const p = Math.round((s / c.total) * 100);
            return (
              <Link href={`/campanha/${c.slug}`} className="campaign-card" key={c.id}>
                <div className="campaign-photo" style={{ backgroundImage: `url(${c.image})` }}>
                  <span className="campaign-tag">{c.status === 'drawn' ? 'ENCERRADA' : c.status === 'paused' ? 'PAUSADA' : p >= 60 ? 'ÚLTIMOS NÚMEROS' : 'DISPONÍVEL'}</span><span className="campaign-number">Nº {String(i + 1).padStart(2, '0')}</span>
                </div>
                <div className="campaign-body">
                  <div className="campaign-category">{c.category.toUpperCase()}</div><h3>{c.title}</h3><p>{c.subtitle}</p>
                  <div className="progress-label"><span>{s} de {c.total} números</span><b>{p}%</b></div><div className="progress"><span style={{ width: `${p}%` }} /></div>
                  {c.status === 'drawn' && c.winner ? <div className="card-link"><Trophy size={15} /> Nº {String(c.winner.number).padStart(2, '0')} · {maskName(c.winner.name)}</div> : <div className="card-link">{brl(c.price)} por número <ArrowUpRight size={16} /></div>}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="manifesto" id="sobre">
        <div className="wrap" style={{ padding: '80px 0' }}>
          <div className="eyebrow"><span className="eyebrow-line" /> COMO FUNCIONA</div><h2 style={{ fontSize: 42, margin: '18px 0 40px' }}>Quatro passos, <em>sem mistério.</em></h2>
          <div className="steps">
            {[['01', 'Escolha a campanha', 'Veja os prêmios, o regulamento e a autorização.'], ['02', 'Selecione seus números', 'Grade em tempo real com números disponíveis, reservados e vendidos.'], ['03', 'Identifique-se e pague', 'Reserva por 10 minutos e pagamento por PIX ou cartão (simulado).'], ['04', 'Acompanhe o resultado', 'Consulte sua participação e o ganhador a qualquer momento.']].map(([n, t, d]) => <div className="value" key={n}><div className="gold" style={{ fontFamily: 'Playfair Display', fontSize: 28 }}>{n}</div><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="access-section"><div className="wrap access-inner"><div><div className="eyebrow"><span className="eyebrow-line" /> JÁ PARTICIPOU?</div><h2>Consulte seus números<br /><em>a qualquer momento.</em></h2><p>Use seu CPF, e-mail ou código do pedido.</p></div><Link className="button button-light" href="/consultar">Consultar participação <ArrowUpRight size={16} /></Link></div></section>
    </Shell>
  );
}
