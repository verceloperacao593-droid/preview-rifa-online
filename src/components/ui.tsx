'use client';
import Link from 'next/link';
import { X } from 'lucide-react';
import { useDB, PERMS, type Admin } from '../lib/store';

export function Modal({ children, onClose, wide }: { children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ width: wide ? 'min(780px,100%)' : undefined, maxHeight: '92vh', overflow: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Fechar"><X /></button>{children}
      </div>
    </div>
  );
}

export function useMe(): Admin | null { const db = useDB(); return db.admins.find((a) => a.id === db.session) || null; }
export const can = (me: Admin | null, p: string) => !!me && me.perms.includes(p);

export function Guard({ perm, children }: { perm: string; children: React.ReactNode }) {
  const me = useMe();
  if (!can(me, perm)) return <div className="card"><h2 style={{ fontSize: 26 }}>Sem permissão</h2><p className="muted">Seu perfil não inclui “{PERMS[perm]}”. Peça a um proprietário para liberar em <Link href="/admin/equipe" className="gold">Equipe e permissões</Link>.</p></div>;
  return <>{children}</>;
}

const TONE: Record<string, string> = { paid: 'ok', approved: 'ok', drawn: 'gold', pending: 'warn', review: 'warn', paused: 'warn', expired: 'bad', refunded: 'bad', draft: '', closed: '' };
export function Pill({ s, label }: { s: string; label: string }) { return <span className={'pill ' + (TONE[s] || '')}>{label}</span>; }
export const ORDER_LABEL: Record<string, string> = { paid: 'Pago', pending: 'Aguardando pagamento', expired: 'Expirado', refunded: 'Estornado' };
