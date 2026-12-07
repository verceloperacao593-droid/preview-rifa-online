'use client';
import { useSyncExternalStore } from 'react';

export type Prize = { name: string; desc: string; image: string };
export type CStatus = 'draft' | 'review' | 'approved' | 'paused' | 'closed' | 'drawn';
export type Campaign = {
  id: string; slug: string; title: string; subtitle: string; category: string; description: string; image: string;
  prizes: Prize[]; price: number; total: number; status: CStatus; authNumber: string; legalBasis: string; rules: string; drawDate: string;
  instant?: { number: number; prize: string }[];
  winner?: { number: number; orderId: string; name: string; at: number; mode: string };
};
export type Order = {
  id: string; code: string; campaignId: string; numbers: number[]; name: string; cpf: string; email: string; phone: string;
  total: number; method: 'pix' | 'card'; status: 'pending' | 'paid' | 'refunded'; createdAt: number; paidAt?: number;
};
export type Admin = { id: string; name: string; email: string; role: string; perms: string[] };
export type DB = { campaigns: Campaign[]; orders: Order[]; admins: Admin[]; session: string | null; log: { at: number; who: string; msg: string }[] };

export const PERMS: Record<string, string> = {
  campanhas: 'Criar e editar campanhas',
  participantes: 'Gerenciar participantes',
  pagamentos: 'Visualizar e gerir pagamentos',
  relatorios: 'Consultar relatórios',
  resultados: 'Gerenciar resultados e ganhadores',
  equipe: 'Controlar permissões dos administradores',
};
export const ROLES: Record<string, { label: string; perms: string[] }> = {
  owner: { label: 'Proprietário', perms: Object.keys(PERMS) },
  admin: { label: 'Administrador', perms: ['campanhas', 'participantes', 'pagamentos', 'relatorios', 'resultados'] },
  editor: { label: 'Editor', perms: ['campanhas', 'relatorios'] },
  viewer: { label: 'Leitor', perms: ['relatorios'] },
};
export const CSTATUS: Record<CStatus, string> = { draft: 'Rascunho', review: 'Em revisão', approved: 'Publicada', paused: 'Pausada', closed: 'Encerrada', drawn: 'Apurada' };

export const TIERS = [{ min: 10, off: 0.05 }, { min: 20, off: 0.1 }, { min: 50, off: 0.15 }];
export function calc(price: number, n: number) { const gross = price * n; const t = [...TIERS].reverse().find((x) => n >= x.min); const off = t ? t.off : 0; return { gross, off, total: Math.round(gross * (1 - off) * 100) / 100 }; }
export const EXP = 10 * 60 * 1000;
export const KEY = 'numera-demo-v3';
export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const pad = (n: number, total: number) => String(n).padStart(String(total).length, '0');
export const dt = (t: number) => new Date(t).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
export const maskCpf = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 11); return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
export const hideCpf = (c: string) => '•••.' + c.slice(4, 7) + '.•••-' + c.slice(-2);
export const maskName = (n: string) => { const p = n.split(' '); return p[0] + (p[1] ? ' ' + p[1][0] + '.' : ''); };
export const effStatus = (o: Order, now = Date.now()): 'paid' | 'pending' | 'refunded' | 'expired' =>
  o.status === 'pending' && now - o.createdAt > EXP ? 'expired' : o.status;

export function rng(s: number) {
  return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const NAMES = ['Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Ferreira', 'Elisa Costa', 'Felipe Rocha', 'Gabriela Alves', 'Henrique Dias', 'Isabela Martins', 'João Pereira', 'Karen Oliveira', 'Lucas Barbosa', 'Mariana Ribeiro', 'Nicolas Araújo', 'Olívia Teixeira', 'Paulo Nogueira'];
export const emailOf = (n: string) => n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(' ', '.') + '@exemplo.com';
const BASE = Date.parse('2026-11-20T12:00:00Z');
const U = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;
const RULES = `1. Esta é uma campanha FICTÍCIA, criada apenas para demonstração da plataforma.\n\n2. Cada número adquirido concorre ao prêmio principal. O resultado é apurado pela organização na data prevista, com registro em ata.\n\n3. Os números ficam reservados por 10 minutos após a identificação; se o pagamento não for confirmado nesse prazo, voltam a ficar disponíveis.\n\n4. O ganhador é contatado pelos dados informados no cadastro. Os dados dos participantes são tratados conforme a LGPD.\n\n5. Em operação real, o regulamento deve citar a autorização/enquadramento legal da campanha, validado por profissional habilitado.`;

function seed(): DB {
  const r = rng(7);
  const cpfs = NAMES.map((_, i) => { const q = rng(i + 100); const d = () => String(Math.floor(q() * 900) + 100); return `${d()}.${d()}.${d()}-${String(Math.floor(q() * 90) + 10)}`; });
  const orders: Order[] = []; let n = 0;
  const mk = (c: Campaign, nums: number[], status: Order['status'], age: number) => {
    const i = Math.floor(r() * NAMES.length); const t = BASE - Math.floor(age * 86400000); n++;
    orders.push({ id: 'o' + n, code: 'NMR-' + (104000 + n * 37), campaignId: c.id, numbers: nums.sort((a, b) => a - b), name: NAMES[i], cpf: cpfs[i], email: emailOf(NAMES[i]), phone: `(41) 9${Math.floor(r() * 9000 + 1000)}-${Math.floor(r() * 9000 + 1000)}`, total: nums.length * c.price, method: r() > 0.4 ? 'pix' : 'card', status, createdAt: t, paidAt: status === 'paid' ? t + 60000 : undefined });
  };
  const fill = (c: Campaign, count: number) => {
    const all = Array.from({ length: c.total }, (_, i) => i + 1);
    for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
    const s = all.slice(0, count); let k = 0;
    while (k < s.length) { const q = Math.min(s.length - k, 1 + Math.floor(r() * 6)); mk(c, s.slice(k, k + q), 'paid', r() * 20); k += q; }
    return all.slice(count);
  };
  const base = { authNumber: 'AUT-DEMO-0001/2026', legalBasis: 'Autorização fictícia emitida para fins de demonstração.', rules: RULES };
  const c1: Campaign = { ...base, id: 'c1', slug: 'iphone-18-pro-max-vermelho', title: 'iPhone 18 Pro Max Vermelho', subtitle: 'Edição vermelha, lacrado e com nota fiscal.', category: 'Tecnologia', description: 'Concorra a um iPhone 18 Pro Max na cor vermelha, novo, lacrado, com nota fiscal e garantia do fabricante.', image: U('photo-1511707171634-5f897ff02aa9'), prizes: [{ name: 'iPhone 18 Pro Max Vermelho', desc: 'Novo e lacrado, com nota fiscal e garantia do fabricante.', image: U('photo-1511707171634-5f897ff02aa9') }], price: 5, total: 300, status: 'approved', drawDate: '2026-12-31' };
  const u1 = fill(c1, 120);
  const PR = ['R$ 100 no PIX', 'R$ 50 no PIX', 'Fone Bluetooth', 'R$ 200 no PIX', 'Vale-compras R$ 150', 'R$ 500 no PIX'];
  [c1].forEach((c) => { const ns = new Set<number>(); const k = Math.max(5, Math.round(c.total * 0.06)); while (ns.size < k) ns.add(1 + Math.floor(r() * c.total)); c.instant = Array.from(ns).sort((a, b) => a - b).map((number, i) => ({ number, prize: PR[i % PR.length] })); });
  mk(c1, [u1[0]], 'refunded', 2); mk(c1, [u1[1]], 'pending', 0.5);
  orders.sort((a, b) => b.createdAt - a.createdAt);
  const A = (id: string, name: string, role: string): Admin => ({ id, name, email: emailOf(name).replace('exemplo.com', 'numera.demo'), role, perms: [...ROLES[role].perms] });
  return { campaigns: [c1], orders, session: null, log: [], admins: [A('a1', 'Marina Duarte', 'owner'), A('a2', 'Carlos Mendes', 'admin'), A('a3', 'Júlia Alves', 'editor'), A('a4', 'Pedro Ramos', 'viewer')] };
}

const SEED = seed();
let cache: DB | null = null;
const subs = new Set<() => void>();
function load(): DB {
  if (typeof window === 'undefined') return SEED;
  if (cache) return cache;
  try { const raw = localStorage.getItem(KEY); cache = raw ? JSON.parse(raw) : seed(); } catch { cache = seed(); }
  return cache!;
}
export function useDB(): DB { return useSyncExternalStore((cb) => { subs.add(cb); return () => { subs.delete(cb); }; }, load, () => SEED); }
export function mutate(fn: (d: DB) => void, msg?: string) {
  const d: DB = structuredClone(load()); fn(d);
  if (msg) { const w = d.admins.find((a) => a.id === d.session); d.log.unshift({ at: Date.now(), who: w ? w.name : 'Participante (demo)', msg }); d.log = d.log.slice(0, 60); }
  cache = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch {}
  subs.forEach((s) => s());
}
export function resetDemo() { cache = seed(); try { localStorage.removeItem(KEY); } catch {} subs.forEach((s) => s()); }

export function takenMap(d: DB, cid: string) {
  const m = new Map<number, 'paid' | 'reserved'>();
  d.orders.filter((o) => o.campaignId === cid).forEach((o) => { const s = effStatus(o); if (s === 'paid' || s === 'pending') o.numbers.forEach((x) => m.set(x, s === 'paid' ? 'paid' : 'reserved')); });
  return m;
}
export const soldCount = (d: DB, cid: string) => Array.from(takenMap(d, cid).values()).filter((v) => v === 'paid').length;

export function createOrder(cid: string, numbers: number[], p: { name: string; cpf: string; email: string; phone: string }): { error?: string; code?: string; bad?: number[] } {
  const d = load(); const t = takenMap(d, cid); const bad = numbers.filter((x) => t.has(x));
  if (bad.length) return { error: `O(s) número(s) ${bad.join(', ')} acabaram de ser reservados por outra pessoa.`, bad };
  const c = d.campaigns.find((x) => x.id === cid)!; const code = 'NMR-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  mutate((x) => { x.orders.unshift({ id: 'o' + Date.now(), code, campaignId: cid, numbers: [...numbers].sort((a, b) => a - b), ...p, total: calc(c.price, numbers.length).total, method: 'pix', status: 'pending', createdAt: Date.now() }); });
  return { code };
}
export const payOrder = (code: string, method: 'pix' | 'card') => mutate((d) => { const o = d.orders.find((x) => x.code === code)!; o.status = 'paid'; o.method = method; o.paidAt = Date.now(); }, `Pagamento confirmado: ${code}`);
export const refundOrder = (code: string) => mutate((d) => { d.orders.find((x) => x.code === code)!.status = 'refunded'; }, `Pedido estornado/cancelado: ${code}`);
export const login = (id: string) => mutate((d) => { d.session = id; });
export const logout = () => mutate((d) => { d.session = null; });
export const saveCampaign = (c: Campaign) => mutate((d) => { const i = d.campaigns.findIndex((x) => x.id === c.id); if (i >= 0) d.campaigns[i] = c; else d.campaigns.unshift(c); }, `Campanha salva: ${c.title}`);
export const deleteCampaign = (id: string) => mutate((d) => { d.campaigns = d.campaigns.filter((x) => x.id !== id); }, 'Campanha excluída');
export const saveAdmin = (a: Admin) => mutate((d) => { const i = d.admins.findIndex((x) => x.id === a.id); if (i >= 0) d.admins[i] = a; else d.admins.push(a); }, `Administrador salvo: ${a.name} (${ROLES[a.role]?.label})`);
export const removeAdmin = (id: string) => mutate((d) => { d.admins = d.admins.filter((x) => x.id !== id); }, 'Administrador removido');

export function drawWinner(cid: string, mode: 'random' | 'manual', manual?: number): string | null {
  const d = load(); const c = d.campaigns.find((x) => x.id === cid)!; const t = takenMap(d, cid); let num = manual;
  if (mode === 'random') { const paid = Array.from(t.entries()).filter(([, v]) => v === 'paid').map(([k]) => k); if (!paid.length) return 'Nenhum número pago para sortear.'; num = paid[Math.floor(Math.random() * paid.length)]; }
  if (!num || num < 1 || num > c.total) return `Informe um número entre 1 e ${c.total}.`;
  const o = d.orders.find((x) => x.campaignId === cid && x.status === 'paid' && x.numbers.includes(num!));
  mutate((x) => { const cc = x.campaigns.find((y) => y.id === cid)!; cc.status = 'drawn'; cc.winner = { number: num!, orderId: o ? o.id : '', name: o ? o.name : 'Número não vendido — sem ganhador', at: Date.now(), mode: mode === 'random' ? 'Sorteio aleatório demonstrativo' : 'Número informado manualmente' }; }, `Apuração: ${c.title} → nº ${num}`);
  return null;
}
export const undoDraw = (cid: string) => mutate((d) => { const c = d.campaigns.find((x) => x.id === cid)!; c.status = 'approved'; delete c.winner; }, 'Apuração desfeita');
