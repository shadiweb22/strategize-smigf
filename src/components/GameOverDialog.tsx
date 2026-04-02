import React from 'react';
import { Button } from '@/components/ui/button';
import { GameState } from '@/hooks/useChessGame';

interface GameOverDialogProps {
  state: GameState;
  onNewGame: () => void;
  onBackToMenu: () => void;
}

export const GameOverDialog: React.FC<GameOverDialogProps> = ({ state, onNewGame, onBackToMenu }) => {
  if (!state.isGameOver) return null;

  let title = 'Game Over';
  let subtitle = '';
  if (state.isCheckmate) {
    const winner = state.turn === 'w' ? 'Black' : 'White';
    title = `${winner} Wins!`;
    subtitle = 'by checkmate';
  } else if (state.isStalemate) {
    title = 'Stalemate';
    subtitle = "It's a draw";
  } else if (state.isDraw) {
    title = 'Draw';
    subtitle = 'Game ended in a draw';
  } else {
    title = 'Time\'s Up!';
    subtitle = `${state.turn === 'w' ? 'Black' : 'White'} wins on time`;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-4 max-w-sm mx-4 shadow-2xl">
        <div className="text-5xl mb-2">
          {state.isCheckmate ? '👑' : '🤝'}
        </div>
        <h2 className="font-heading text-3xl font-bold text-foreground">{title}</h2>
        <p className="text-muted-foreground">{subtitle}</p>
        <p className="text-sm text-muted-foreground">{state.moveCount} moves played</p>
        <div className="flex gap-3 pt-2">
          <Button variant="outline" onClick={onBackToMenu} className="flex-1">Menu</Button>
          <Button onClick={onNewGame} className="flex-1">Play Again</Button>
        </div>
      </div>
    </div>
  );
};
