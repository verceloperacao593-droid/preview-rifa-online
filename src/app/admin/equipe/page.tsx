'use client';
import { useState } from 'react';
import { Guard, useMe } from '../../../components/ui';
import { useDB, saveAdmin, removeAdmin, PERMS, ROLES, dt, type Admin } from '../../../lib/store';

export default function Equipe() {
  const db = useDB(); const me = useMe(); const [n, setN] = useState({ name: '', email: '', role: 'viewer' });
  const upd = (a: Admin, p: Partial<Admin>) => saveAdmin({ ...a, ...p });
  return <Guard perm="equipe">
    <h1 className="h1">Equipe e permissões</h1>
    <div style={{ display: 'grid', gap: 14 }}>{db.admins.map((a) => <div className="card" key={a.id}>
      <div className="row" style={{ justifyContent: 'space-between' }}><div><b>{a.name}</b> <small className="muted">{a.email}</small></div>
        <div className="row"><select value={a.role} onChange={(e) => upd(a, { role: e.target.value, perms: [...ROLES[e.target.value].perms] })}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>{a.id !== me?.id && <button className="linkbtn" onClick={() => { if (confirm('Remover administrador?')) removeAdmin(a.id); }}>Remover</button>}</div></div>
      <div className="perms">{Object.entries(PERMS).map(([k, l]) => <label className="check" key={k}><input type="checkbox" checked={a.perms.includes(k)} disabled={a.id === me?.id && k === 'equipe'} onChange={(e) => upd(a, { perms: e.target.checked ? [...a.perms, k] : a.perms.filter((x) => x !== k) })} /> {l}</label>)}</div>
    </div>)}</div>
    <div className="card" style={{ marginTop: 20 }}><h3 className="h3">Adicionar administrador</h3>
      <form className="row" onSubmit={(e) => { e.preventDefault(); saveAdmin({ id: 'a' + Date.now(), name: n.name, email: n.email, role: n.role, perms: [...ROLES[n.role].perms] }); setN({ name: '', email: '', role: 'viewer' }); }}>
        <input required placeholder="Nome" value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} /><input required type="email" placeholder="E-mail" value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} />
        <select value={n.role} onChange={(e) => setN({ ...n, role: e.target.value })}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select><button className="button button-small" type="submit">Adicionar</button></form></div>
    <div className="card" style={{ marginTop: 20 }}><h3 className="h3">Registro de atividades</h3>{db.log.length ? db.log.slice(0, 15).map((l, i) => <div key={i} className="logline"><span className="muted">{dt(l.at)}</span> <b>{l.who}</b> — {l.msg}</div>) : <p className="muted">Nenhuma atividade ainda. Faça alterações no painel para ver o registro.</p>}</div>
  </Guard>;
}
