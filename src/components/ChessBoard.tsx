import React from 'react';
import { Square } from 'chess.js';
import { ChessPiece } from '@/lib/chess-pieces';
import { GameState } from '@/hooks/useChessGame';
import { cn } from '@/lib/utils';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'];

interface ChessBoardProps {
  state: GameState;
  onSquareClick: (square: Square) => void;
  flipped?: boolean;
  boardTheme?: 'classic' | 'wood' | 'blue' | 'green';
}

const themeColors: Record<string, { light: string; dark: string }> = {
  classic: { light: 'bg-[hsl(35,30%,72%)]', dark: 'bg-[hsl(28,25%,40%)]' },
  wood: { light: 'bg-[hsl(35,40%,75%)]', dark: 'bg-[hsl(25,35%,38%)]' },
  blue: { light: 'bg-[hsl(210,30%,75%)]', dark: 'bg-[hsl(210,40%,40%)]' },
  green: { light: 'bg-[hsl(120,20%,72%)]', dark: 'bg-[hsl(120,25%,35%)]' },
};

export const ChessBoard: React.FC<ChessBoardProps> = ({
  state,
  onSquareClick,
  flipped = false,
  boardTheme = 'classic',
}) => {
  const { fen, selectedSquare, possibleMoves, lastMove, isCheck } = state;

  // Parse FEN to get board
  const rows = fen.split(' ')[0].split('/');
  const board: ({ type: string; color: string } | null)[][] = rows.map(row => {
    const pieces: ({ type: string; color: string } | null)[] = [];
    for (const ch of row) {
      if (ch >= '1' && ch <= '8') {
        for (let i = 0; i < parseInt(ch); i++) pieces.push(null);
      } else {
        pieces.push({
          type: ch.toLowerCase(),
          color: ch === ch.toUpperCase() ? 'w' : 'b',
        });
      }
    }
    return pieces;
  });

  // Find king in check
  let checkSquare: string | null = null;
  if (isCheck) {
    const turn = state.turn;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          checkSquare = `${FILES[c]}${RANKS[r]}`;
        }
      }
    }
  }

  const files = flipped ? [...FILES].reverse() : FILES;
  const ranks = flipped ? [...RANKS].reverse() : RANKS;

  const theme = themeColors[boardTheme] || themeColors.classic;

  return (
    <div className="relative">
      <div className="grid grid-cols-8 rounded-lg overflow-hidden shadow-2xl border-2 border-border">
        {ranks.map((rank, ri) =>
          files.map((file, fi) => {
            const square = `${file}${rank}` as Square;
            const boardR = RANKS.indexOf(rank);
            const boardC = FILES.indexOf(file);
            const piece = board[boardR]?.[boardC] || null;
            const isLight = (boardR + boardC) % 2 === 0;
            const isSelected = selectedSquare === square;
            const isPossibleMove = possibleMoves.includes(square);
            const isLastMoveSquare = lastMove && (lastMove.from === square || lastMove.to === square);
            const isCheckSquare = checkSquare === square;

            return (
              <button
                key={square}
                onClick={() => onSquareClick(square)}
                className={cn(
                  'relative aspect-square flex items-center justify-center transition-colors duration-150',
                  'w-full',
                  isLight ? theme.light : theme.dark,
                  isSelected && 'ring-2 ring-inset ring-primary z-10',
                  isLastMoveSquare && 'bg-primary/20',
                  isCheckSquare && 'bg-destructive/50',
                )}
              >
                {/* Coordinate labels */}
                {fi === 0 && (
                  <span className={cn(
                    'absolute top-0.5 left-0.5 text-[10px] font-semibold opacity-50',
                    isLight ? 'text-[hsl(28,25%,40%)]' : 'text-[hsl(35,30%,72%)]'
                  )}>
                    {rank}
                  </span>
                )}
                {ri === 7 && (
                  <span className={cn(
                    'absolute bottom-0.5 right-0.5 text-[10px] font-semibold opacity-50',
                    isLight ? 'text-[hsl(28,25%,40%)]' : 'text-[hsl(35,30%,72%)]'
                  )}>
                    {file}
                  </span>
                )}

                {/* Possible move indicator */}
                {isPossibleMove && !piece && (
                  <div className="absolute w-3 h-3 rounded-full bg-primary/40" />
                )}
                {isPossibleMove && piece && (
                  <div className="absolute inset-0 border-[3px] border-primary/50 rounded-sm" />
                )}

                {/* Piece */}
                {piece && (
                  <div className={cn(
                    'transition-transform duration-100',
                    isSelected && 'scale-110',
                  )}>
                    <ChessPiece piece={piece} size={56} />
                  </div>
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
