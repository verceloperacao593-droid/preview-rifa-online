'use client';
import Link from 'next/link';
import { useState } from 'react';
import { CloudDownload, Home, ListChecks, Megaphone, Menu, MessageCircle, ShieldCheck, User, X } from 'lucide-react';

export function Brand() {
  return <Link className="brand" href="/"><span className="brand-mark">N</span><span>NÚMERA<span className="brand-dot">.</span><small>PRÊMIOS & EXPERIÊNCIAS</small></span></Link>;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [menu, setMenu] = useState(false); const [banner, setBanner] = useState(true);
  const items: [string, string, any, string?][] = [['/', 'Início', Home], ['/#campanhas', 'Campanhas', Megaphone], ['/consultar', 'Meus números', ListChecks, 'Novo'], ['/admin', 'Área administrativa', ShieldCheck]];
  return (
    <div className="app">
      <header className="app-head">
        <button className="hamb" aria-label="Abrir menu" onClick={() => setMenu(true)}><Menu size={26} /></button>
        <Brand />
        <Link className="enter" href="/consultar"><User size={15} /> Entrar</Link>
      </header>
      {menu && <div className="menu-ov"><div className="menu-top"><Brand /><button className="hamb" aria-label="Fechar" onClick={() => setMenu(false)}><X size={28} /></button></div>
        <nav>{items.map(([h, l, Icon, tag]) => <Link key={h} href={h} onClick={() => setMenu(false)}><Icon size={20} /> {l}{tag && <em>{tag}</em>}</Link>)}</nav></div>}
      <div className="app-body">
        <div className="demo-bar">DEMONSTRAÇÃO — dados fictícios, nenhum pagamento real.</div>
        {children}
        <footer className="app-foot"><Brand /><p>© 2026 NÚMERA · Protótipo para demonstração.<br />Campanhas, pessoas, autorizações e pagamentos são fictícios.</p></footer>
      </div>
      {banner && <div className="banner"><span className="banner-ic"><CloudDownload size={20} /></span><span><b>Instale nosso APP Grátis</b><small>Receba promoções exclusivas! 🎁</small></span><button aria-label="Fechar" onClick={() => setBanner(false)}><X size={13} /></button></div>}
      <button className="wa" aria-label="Atendimento (demonstração)"><MessageCircle size={28} /></button>
    </div>
  );
}
