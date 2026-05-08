import { Button } from '@/shared/ui/button';
import { QRCodeSVG } from 'qrcode.react';
import { Users, Play } from 'lucide-react';
import { AVATAR_COLORS } from '@/shared/constants/quiz';
import { HostWaitingPhaseProps } from '../model/types';

export function HostWaitingPhase({ title, participants, roomCode, onStart }: HostWaitingPhaseProps) {
  return (
    <div className="max-w-2xl mx-auto space-y-6 py-4">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">{title}</h2>
        <p className="text-slate-400">Ожидание участников...</p>
      </div>

      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 text-center space-y-3">
        <p className="text-slate-400 text-sm">Код комнаты</p>
        <p className="text-6xl font-mono font-bold text-purple-400 tracking-widest">{roomCode || '...'}</p>
        <p className="text-slate-500 text-xs">Попросите участников перейти на сайт и ввести этот код</p>
      </div>

      <div className="flex justify-center">
        <div className="bg-white p-4 rounded-2xl shadow-lg">
          <QRCodeSVG
            value={`${typeof window !== 'undefined' ? window.location.origin : ''}/join/${roomCode || ''}`}
            size={160}
          />
        </div>
      </div>

      {participants.length > 0 ? (
        <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-white font-medium">
              <Users className="w-4 h-4 text-purple-400" />
              Участники
            </div>
            <span className="text-slate-400 text-sm bg-slate-700 px-2.5 py-0.5 rounded-full">
              {participants.length}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {participants.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2 bg-slate-700/60 rounded-xl p-2.5">
                <div
                  className={`w-8 h-8 rounded-full bg-gradient-to-br ${AVATAR_COLORS[i % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shrink-0`}
                >
                  {p.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-white text-sm truncate">{p.name}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center text-slate-500 py-4">
          <Users className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p className="text-sm">Пока никто не присоединился</p>
        </div>
      )}

      <Button
        onClick={onStart}
        disabled={participants.length === 0}
        className="w-full py-6 text-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white rounded-xl shadow-lg disabled:opacity-50"
      >
        <Play className="w-5 h-5 mr-2" />
        {participants.length === 0 ? 'Ожидание участников...' : 'Начать викторину'}
      </Button>
    </div>
  );
}
