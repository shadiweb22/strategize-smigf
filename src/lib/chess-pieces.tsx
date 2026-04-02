import React from 'react';

const pieceUnicode: Record<string, string> = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
};

export function getPieceChar(piece: { type: string; color: string } | null): string {
  if (!piece) return '';
  const key = `${piece.color}${piece.type.toUpperCase()}`;
  return pieceUnicode[key] || '';
}

interface ChessPieceProps {
  piece: { type: string; color: string } | null;
  size?: number;
}

export const ChessPiece: React.FC<ChessPieceProps> = ({ piece, size = 48 }) => {
  if (!piece) return null;
  const char = getPieceChar(piece);
  return (
    <span
      className="select-none pointer-events-none transition-transform duration-150"
      style={{
        fontSize: size * 0.75,
        lineHeight: 1,
        filter: piece.color === 'w'
          ? 'drop-shadow(1px 1px 2px rgba(0,0,0,0.5))'
          : 'drop-shadow(1px 1px 2px rgba(0,0,0,0.3))',
        color: piece.color === 'w' ? '#f5f0e8' : '#1a1a2e',
        WebkitTextStroke: piece.color === 'w' ? '0.5px rgba(0,0,0,0.3)' : '0.5px rgba(255,255,255,0.15)',
      }}
    >
      {char}
    </span>
  );
};
