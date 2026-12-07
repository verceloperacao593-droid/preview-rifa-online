'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronRight, CircleHelp, Ticket, Trophy, Zap } from 'lucide-react';
import { Shell } from '../components/Chrome';
import { useDB, soldCount, maskName, pad } from '../lib/store';

const FAQ: [string, string][] = [
  ['Como acessar minhas compras?', 'Toque em “Meus números” no menu e informe seu CPF, e-mail ou o código do pedido. Você vê seus números, o status do pagamento e se foi premiado.'],
  ['Como envio o comprovante?', 'Não precisa. O pagamento por PIX é confirmado automaticamente pelo sistema. Nesta demonstração, use o botão “Simular pagamento” no checkout.'],
  ['Como é o processo do sorteio?', 'Cada campanha mostra a forma de extração e a data de apuração. O resultado e o ganhador ficam publicados na própria página da campanha.'],
  ['Esta plataforma é real?', 'Não. É um protótipo com dados fictícios para demonstração. Nenhum valor é cobrado e nenhum prêmio é entregue.'],
];

export default function Home() {
  const db = useDB(); const [open, setOpen] = useState<number | null>(null);
  const list = db.campaigns.filter((c) => ['approved', 'paused', 'drawn'].includes(c.status));
  return (
    <Shell>
      <section className="sec" id="campanhas">
        <h2 className="sec-title"><Zap size={26} /> Campanhas <small>Escolha sua sorte</small></h2>
        {list.map((c) => {
          const s = soldCount(db, c.id); const p = Math.round((s / c.total) * 100);
          return (
            <Link href={`/campanha/${c.slug}`} className="camp" key={c.id}>
              <div className="camp-img" style={{ backgroundImage: `url(${c.image})` }}>
                <span className="camp-tag">{c.status === 'drawn' ? 'ENCERRADA' : c.status === 'paused' ? 'PAUSADA' : p >= 60 ? 'ÚLTIMOS NÚMEROS' : 'DISPONÍVEL'}</span>
                <div className="camp-cap"><b>{c.title}</b><small>{c.status === 'drawn' && c.winner ? `RESULTADO: Nº ${pad(c.winner.number, c.total)} · ${maskName(c.winner.name)}` : 'PARTICIPE E CONCORRA!'}</small></div>
              </div>
              <div className="camp-meta"><span>{s} de {c.total} números</span><b>{p}%</b></div><div className="progress"><span style={{ width: p + '%' }} /></div>
              <span className="cta">{c.status === 'drawn' ? <><Trophy size={20} /> VER RESULTADO</> : <><Ticket size={22} /> ADQUIRA JÁ</>}</span>
            </Link>
          );
        })}
      </section>
      <section className="sec">
        <h2 className="sec-title"><CircleHelp size={24} /> Perguntas frequentes</h2>
        {FAQ.map(([q, a], i) => <div className={'faq' + (open === i ? ' open' : '')} key={q}><button onClick={() => setOpen(open === i ? null : i)}><ChevronRight size={15} /> {q}</button>{open === i && <p>{a}</p>}</div>)}
      </section>
    </Shell>
  );
}
