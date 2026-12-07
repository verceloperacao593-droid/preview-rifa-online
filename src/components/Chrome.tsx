'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ArrowUpRight, Instagram, Menu, Sparkles, X } from 'lucide-react';

export function Brand() {
  return <Link className="brand" href="/"><span className="brand-mark">N</span><span>NÚMERA<span className="brand-dot">.</span><small>EXPERIÊNCIAS EXTRAORDINÁRIAS</small></span></Link>;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [o, setO] = useState(false);
  return (
    <main>
      <div className="demo-bar"><Sparkles size={12} /> AMBIENTE DE DEMONSTRAÇÃO — todos os dados são fictícios e nenhum pagamento real é processado.</div>
      <header className="nav wrap">
        <Brand />
        <nav className={o ? 'nav-links open' : 'nav-links'} onClick={() => setO(false)}>
          <Link href="/#campanhas">Campanhas</Link><Link href="/#sobre">Como funciona</Link><Link href="/consultar">Consultar participação</Link>
        </nav>
        <div className="nav-actions"><Link className="login-link" href="/admin">Área administrativa</Link><Link className="button button-small" href="/#campanhas">Participar <ArrowUpRight size={15} /></Link></div>
        <button className="mobile-menu" aria-label="Menu" onClick={() => setO(!o)}>{o ? <X /> : <Menu />}</button>
      </header>
      {children}
      <footer className="footer">
        <div className="wrap footer-top"><Brand /><div className="footer-links"><Link href="/#campanhas">Campanhas</Link><Link href="/consultar">Consultar participação</Link><Link href="/admin">Administração</Link></div><span className="social"><Instagram /></span></div>
        <div className="wrap footer-bottom"><span>© 2026 NÚMERA. Protótipo para demonstração.</span><span>Campanhas, pessoas, autorizações e pagamentos são fictícios.</span></div>
      </footer>
    </main>
  );
}
