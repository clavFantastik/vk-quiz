import { SessionStatus } from './types';

export const SESSION_STATUS_CONFIG: Record<SessionStatus, { label: string; className: string }> = {
  WAITING: { label: 'Ожидание', className: 'bg-yellow-500/20 text-yellow-600 border-yellow-500/30' },
  ACTIVE: { label: 'Активна', className: 'bg-green-500/20 text-green-600 border-green-500/30' },
  FINISHED: { label: 'Завершена', className: 'bg-slate-500/20 text-slate-500 border-slate-500/30' },
};
