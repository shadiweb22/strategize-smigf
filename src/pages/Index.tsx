import React, { useState, useCallback } from 'react';
import { GameSetup } from '@/components/GameSetup';
import { ChessBoard } from '@/components/ChessBoard';
import { GameControls } from '@/components/GameControls';
import { PlayerInfo } from '@/components/PlayerInfo';
import { MoveHistory } from '@/components/MoveHistory';
import { GameOverDialog } from '@/components/GameOverDialog';
import { useChessGame, GameMode, Difficulty, TimeControl } from '@/hooks/useChessGame';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Palette } from 'lucide-react';
import { cn } from '@/lib/utils';

type BoardTheme = 'classic' | 'wood' | 'blue' | 'green';

const GamePage: React.FC<{
  mode: GameMode;
  difficulty: Difficulty;
  timeControl: TimeControl;
  onBack: () => void;
}> = ({ mode, difficulty, timeControl, onBack }) => {
  const { state, selectSquare, undo, reset } = useChessGame(mode, difficulty, timeControl);
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('classic');
  const [flipped, setFlipped] = useState(false);

  const themes: BoardTheme[] = ['classic', 'wood', 'blue', 'green'];

  const whiteName = mode === 'ai' ? 'You' : 'White';
  const blackName = mode === 'ai' ? `AI (${difficulty})` : 'Black';

  return (
    <div className="min-h-screen bg-background">
      <GameOverDialog state={state} onNewGame={reset} onBackToMenu={onBack} />

      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5">
          <ArrowLeft className="w-4 h-4" />
          Menu
        </Button>
        <h1 className="font-heading text-lg font-bold text-foreground">♔ Chess</h1>
        <div className="flex gap-1">
          {themes.map(t => (
            <button
              key={t}
              onClick={() => setBoardTheme(t)}
              className={cn(
                'w-6 h-6 rounded-full border-2 transition-all',
                boardTheme === t ? 'border-primary scale-110' : 'border-border',
                t === 'classic' && 'bg-[hsl(35,30%,72%)]',
                t === 'wood' && 'bg-[hsl(25,35%,38%)]',
                t === 'blue' && 'bg-[hsl(210,40%,40%)]',
                t === 'green' && 'bg-[hsl(120,25%,35%)]',
              )}
              title={t}
            />
          ))}
        </div>
      </div>

      {/* Game Layout */}
      <div className="max-w-5xl mx-auto px-4 py-4">
        <div className="flex flex-col lg:flex-row gap-4 items-start">
          {/* Board column */}
          <div className="flex-1 w-full max-w-[560px] mx-auto space-y-3">
            <PlayerInfo
              name={flipped ? whiteName : blackName}
              color={flipped ? 'w' : 'b'}
              isActive={state.turn === (flipped ? 'w' : 'b')}
              time={flipped ? state.whiteTime : state.blackTime}
              thinking={mode === 'ai' && state.aiThinking && state.turn === 'b'}
            />

            <ChessBoard
              state={state}
              onSquareClick={selectSquare}
              flipped={flipped}
              boardTheme={boardTheme}
            />

            <PlayerInfo
              name={flipped ? blackName : whiteName}
              color={flipped ? 'b' : 'w'}
              isActive={state.turn === (flipped ? 'b' : 'w')}
              time={flipped ? state.blackTime : state.whiteTime}
            />
          </div>

          {/* Side panel */}
          <div className="w-full lg:w-64 space-y-3">
            <GameControls state={state} onUndo={undo} onReset={reset} isLocal={mode === 'local'} />

            <Button
              variant="outline"
              size="sm"
              onClick={() => setFlipped(f => !f)}
              className="w-full"
            >
              🔄 Flip Board
            </Button>

            {/* Status */}
            <div className="bg-card rounded-lg border border-border p-3">
              <p className="text-sm font-medium text-foreground">
                {state.isCheck && !state.isCheckmate && '⚠️ Check!'}
                {state.isCheckmate && '👑 Checkmate!'}
                {state.isStalemate && '🤝 Stalemate'}
                {!state.isCheck && !state.isGameOver && (
                  <span>{state.turn === 'w' ? '⬜' : '⬛'} {state.turn === 'w' ? 'White' : 'Black'} to move</span>
                )}
              </p>
            </div>

            <MoveHistory moves={state.moveHistory} />
          </div>
        </div>
      </div>
    </div>
  );
};

const Index: React.FC = () => {
  const [gameConfig, setGameConfig] = useState<{
    mode: GameMode;
    difficulty: Difficulty;
    timeControl: TimeControl;
  } | null>(null);

  if (!gameConfig) {
    return (
      <GameSetup
        onStart={(mode, difficulty, timeControl) =>
          setGameConfig({ mode, difficulty, timeControl })
        }
      />
    );
  }

  return (
    <GamePage
      key={`${gameConfig.mode}-${gameConfig.difficulty}-${gameConfig.timeControl}-${Date.now()}`}
      mode={gameConfig.mode}
      difficulty={gameConfig.difficulty}
      timeControl={gameConfig.timeControl}
      onBack={() => setGameConfig(null)}
    />
  );
};

export default Index;
