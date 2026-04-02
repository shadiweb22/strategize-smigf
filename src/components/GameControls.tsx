import React from 'react';
import { Button } from '@/components/ui/button';
import { GameState } from '@/hooks/useChessGame';
import { RotateCcw, Undo2, Flag } from 'lucide-react';

interface GameControlsProps {
  state: GameState;
  onUndo: () => void;
  onReset: () => void;
  isLocal: boolean;
}

export const GameControls: React.FC<GameControlsProps> = ({ state, onUndo, onReset, isLocal }) => {
  return (
    <div className="flex items-center gap-2">
      {isLocal && (
        <Button
          variant="outline"
          size="sm"
          onClick={onUndo}
          disabled={state.moveCount === 0 || state.isGameOver}
          className="gap-1.5"
        >
          <Undo2 className="w-4 h-4" />
          Undo
        </Button>
      )}
      <Button variant="outline" size="sm" onClick={onReset} className="gap-1.5">
        <RotateCcw className="w-4 h-4" />
        New Game
      </Button>
    </div>
  );
};
