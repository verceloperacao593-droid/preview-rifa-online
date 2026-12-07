'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, CreditCard, Gift, LogOut, RotateCcw, ShieldCheck, Trophy, Users } from 'lucide-react';
import { Brand } from '../../components/Chrome';
import { can, useMe } from '../../components/ui';
import { useDB, login, logout, resetDemo, ROLES } from '../../lib/store';

const LINKS: [string, string, string, any][] = [
  ['/admin', 'Visão geral e relatórios', 'relatorios', BarChart3], ['/admin/campanhas', 'Campanhas', 'campanhas', Gift], ['/admin/participantes', 'Participantes', 'participantes', Users],
  ['/admin/pagamentos', 'Pagamentos', 'pagamentos', CreditCard], ['/admin/resultados', 'Resultados e ganhadores', 'resultados', Trophy], ['/admin/equipe', 'Equipe e permissões', 'equipe', ShieldCheck],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const db = useDB(); const me = useMe(); const path = usePathname();
  if (!me) return (
    <div className="login-wrap"><div className="card" style={{ width: 'min(460px,100%)' }}>
      <Brand /><div className="demo-bar" style={{ margin: '22px 0' }}>ACESSO DE DEMONSTRAÇÃO — sem senha</div>
      <h2 style={{ fontSize: 30, margin: '0 0 6px' }}>Área administrativa</h2><p className="muted" style={{ fontSize: 12 }}>Entre com um perfil para ver como as permissões mudam o que cada pessoa enxerga.</p>
      <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>{db.admins.map((a) => <button key={a.id} className="who" onClick={() => login(a.id)}><b>{a.name}</b><span>{ROLES[a.role]?.label || a.role} · {a.email}</span></button>)}</div>
      <p style={{ marginTop: 18 }}><Link className="text-link" href="/">← Voltar ao site</Link></p>
    </div></div>
  );
  return (
    <div className="adm">
      <aside className="adm-side">
        <div><Brand /><span className="adm-tag">PAINEL ADMIN</span></div><nav>{LINKS.filter(([, , p]) => can(me, p)).map(([h, l, , Icon]) => <Link key={h} href={h} className={path === h ? 'on' : ''}><Icon size={15} /> {l}</Link>)}</nav>
        <div className="adm-foot"><div className="who-box"><span className="avatar">{me.name[0]}</span><div><b>{me.name}</b><small>{ROLES[me.role]?.label || me.role}</small></div></div>
          <Link href="/" className="text-link">Ver site público</Link>
          <button className="linkbtn" onClick={() => { if (confirm('Restaurar os dados de demonstração originais?')) resetDemo(); }}><RotateCcw size={12} /> Restaurar dados demo</button>
          <button className="linkbtn" onClick={logout}><LogOut size={12} /> Sair</button></div>
      </aside>
      <section className="adm-main"><div className="demo-bar" style={{ marginBottom: 24 }}>DEMONSTRAÇÃO — alterações ficam salvas apenas neste navegador.</div>{children}</section>
    </div>
  );
}
