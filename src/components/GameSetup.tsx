import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { GameMode, Difficulty, TimeControl } from '@/hooks/useChessGame';
import { cn } from '@/lib/utils';
import { Users, Bot, Zap, Clock, Timer } from 'lucide-react';

interface GameSetupProps {
  onStart: (mode: GameMode, difficulty: Difficulty, timeControl: TimeControl) => void;
}

export const GameSetup: React.FC<GameSetupProps> = ({ onStart }) => {
  const [mode, setMode] = useState<GameMode>('local');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [timeControl, setTimeControl] = useState<TimeControl>('none');

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center space-y-2">
          <h1 className="font-heading text-5xl font-bold text-foreground tracking-tight">
            ♔ Chess
          </h1>
          <p className="text-muted-foreground">Choose your game settings</p>
        </div>

        {/* Game Mode */}
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-foreground">Game Mode</h2>
          <div className="grid grid-cols-2 gap-3">
            {([
              { value: 'local' as GameMode, label: 'Two Players', icon: Users, desc: 'Play locally' },
              { value: 'ai' as GameMode, label: 'vs AI Bot', icon: Bot, desc: 'Challenge the engine' },
            ]).map(({ value, label, icon: Icon, desc }) => (
              <button
                key={value}
                onClick={() => setMode(value)}
                className={cn(
                  'p-4 rounded-xl border-2 transition-all duration-200 text-left',
                  mode === value
                    ? 'border-primary bg-primary/10'
                    : 'border-border bg-card hover:border-primary/50',
                )}
              >
                <Icon className={cn('w-6 h-6 mb-2', mode === value ? 'text-primary' : 'text-muted-foreground')} />
                <p className="font-semibold text-sm text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty (AI only) */}
        {mode === 'ai' && (
          <div className="space-y-3">
            <h2 className="font-heading text-lg font-semibold text-foreground">Difficulty</h2>
            <div className="flex gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map(d => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={cn(
                    'flex-1 py-2.5 px-4 rounded-lg border-2 text-sm font-medium capitalize transition-all',
                    difficulty === d
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/50',
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Time Control */}
        <div className="space-y-3">
          <h2 className="font-heading text-lg font-semibold text-foreground">Time Control</h2>
          <div className="grid grid-cols-2 gap-2">
            {([
              { value: 'none' as TimeControl, label: 'Unlimited', icon: '∞' },
              { value: 'blitz' as TimeControl, label: 'Blitz (5 min)', icon: '⚡' },
              { value: 'rapid' as TimeControl, label: 'Rapid (10 min)', icon: '🕐' },
              { value: 'classical' as TimeControl, label: 'Classical (30 min)', icon: '🏛️' },
            ]).map(({ value, label, icon }) => (
              <button
                key={value}
                onClick={() => setTimeControl(value)}
                className={cn(
                  'py-2.5 px-4 rounded-lg border-2 text-sm font-medium transition-all flex items-center gap-2',
                  timeControl === value
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-card text-muted-foreground hover:border-primary/50',
                )}
              >
                <span>{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </div>

        <Button
          onClick={() => onStart(mode, difficulty, timeControl)}
          className="w-full h-12 text-lg font-heading font-semibold"
          size="lg"
        >
          Start Game
        </Button>
      </div>
    </div>
  );
};
