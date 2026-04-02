import React from 'react';
import { cn } from '@/lib/utils';

interface PlayerInfoProps {
  name: string;
  color: 'w' | 'b';
  isActive: boolean;
  time?: number;
  thinking?: boolean;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const PlayerInfo: React.FC<PlayerInfoProps> = ({ name, color, isActive, time, thinking }) => {
  return (
    <div className={cn(
      'flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-300',
      isActive ? 'bg-primary/15 border border-primary/30' : 'bg-card border border-border',
    )}>
      <div className="flex items-center gap-3">
        <div className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center text-lg font-bold',
          color === 'w' ? 'bg-[#f5f0e8] text-[#1a1a2e]' : 'bg-[#1a1a2e] text-[#f5f0e8] border border-border',
        )}>
          {color === 'w' ? '♔' : '♚'}
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">{name}</p>
          {thinking && (
            <p className="text-xs text-primary animate-pulse">Thinking...</p>
          )}
        </div>
      </div>
      {time !== undefined && time > 0 && (
        <div className={cn(
          'font-mono text-lg font-bold px-3 py-1 rounded-md',
          isActive ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
          time <= 30 && isActive && 'text-destructive animate-pulse',
        )}>
          {formatTime(time)}
        </div>
      )}
    </div>
  );
};
