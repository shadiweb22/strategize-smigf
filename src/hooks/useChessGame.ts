import { useState, useCallback, useRef, useEffect } from 'react';
import { Chess, Square, Move } from 'chess.js';
import { getBestMove } from '@/lib/chess-ai';
import { sounds } from '@/lib/chess-sounds';

export type GameMode = 'local' | 'ai';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type TimeControl = 'none' | 'blitz' | 'rapid' | 'classical';

const TIME_CONTROLS: Record<TimeControl, number> = {
  none: 0,
  blitz: 300,
  rapid: 600,
  classical: 1800,
};

export interface GameState {
  fen: string;
  turn: 'w' | 'b';
  isCheck: boolean;
  isCheckmate: boolean;
  isStalemate: boolean;
  isDraw: boolean;
  isGameOver: boolean;
  selectedSquare: Square | null;
  possibleMoves: Square[];
  lastMove: { from: Square; to: Square } | null;
  moveHistory: string[];
  capturedPieces: { w: string[]; b: string[] };
  whiteTime: number;
  blackTime: number;
  aiThinking: boolean;
  moveCount: number;
}

export function useChessGame(mode: GameMode, difficulty: Difficulty = 'medium', timeControl: TimeControl = 'none') {
  const gameRef = useRef(new Chess());
  const historyRef = useRef<string[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const initialTime = TIME_CONTROLS[timeControl];

  const [state, setState] = useState<GameState>({
    fen: gameRef.current.fen(),
    turn: 'w',
    isCheck: false,
    isCheckmate: false,
    isStalemate: false,
    isDraw: false,
    isGameOver: false,
    selectedSquare: null,
    possibleMoves: [],
    lastMove: null,
    moveHistory: [],
    capturedPieces: { w: [], b: [] },
    whiteTime: initialTime,
    blackTime: initialTime,
    aiThinking: false,
    moveCount: 0,
  });

  const updateState = useCallback((extra: Partial<GameState> = {}) => {
    const g = gameRef.current;
    setState(prev => ({
      ...prev,
      fen: g.fen(),
      turn: g.turn() as 'w' | 'b',
      isCheck: g.isCheck(),
      isCheckmate: g.isCheckmate(),
      isStalemate: g.isStalemate(),
      isDraw: g.isDraw(),
      isGameOver: g.isGameOver(),
      moveHistory: g.history(),
      moveCount: g.history().length,
      ...extra,
    }));
  }, []);

  // Timer
  useEffect(() => {
    if (timeControl === 'none' || state.isGameOver) return;
    timerRef.current = setInterval(() => {
      setState(prev => {
        if (prev.isGameOver || prev.aiThinking) return prev;
        const key = prev.turn === 'w' ? 'whiteTime' : 'blackTime';
        const newTime = prev[key] - 1;
        if (newTime <= 0) {
          sounds.gameOver();
          return { ...prev, [key]: 0, isGameOver: true };
        }
        return { ...prev, [key]: newTime };
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timeControl, state.isGameOver]);

  const makeAIMove = useCallback(() => {
    setState(prev => ({ ...prev, aiThinking: true }));
    setTimeout(() => {
      const move = getBestMove(gameRef.current.fen(), difficulty);
      if (move) {
        const result = gameRef.current.move(move);
        if (result) {
          if (result.captured) sounds.capture();
          else if (result.flags.includes('k') || result.flags.includes('q')) sounds.castle();
          else sounds.move();
          if (gameRef.current.isCheck()) sounds.check();
          if (gameRef.current.isGameOver()) sounds.gameOver();
          updateState({
            lastMove: { from: move.from as Square, to: move.to as Square },
            aiThinking: false,
            selectedSquare: null,
            possibleMoves: [],
          });
          historyRef.current.push(gameRef.current.fen());
        }
      }
      setState(prev => ({ ...prev, aiThinking: false }));
    }, 0);
  }, [difficulty, updateState]);

  const selectSquare = useCallback((square: Square) => {
    const g = gameRef.current;
    if (state.isGameOver || state.aiThinking) return;
    if (mode === 'ai' && g.turn() === 'b') return;

    const piece = g.get(square);

    // If a piece is selected and clicking a possible move
    if (state.selectedSquare) {
      if (state.possibleMoves.includes(square)) {
        // Check for promotion
        const movingPiece = g.get(state.selectedSquare);
        let promotion: string | undefined;
        if (movingPiece?.type === 'p') {
          const rank = square[1];
          if ((movingPiece.color === 'w' && rank === '8') || (movingPiece.color === 'b' && rank === '1')) {
            promotion = 'q'; // Auto-queen for now
          }
        }

        try {
          const result = g.move({ from: state.selectedSquare, to: square, promotion: promotion as any });
          if (result) {
            if (result.captured) sounds.capture();
            else if (result.flags.includes('k') || result.flags.includes('q')) sounds.castle();
            else sounds.move();
            if (g.isCheck()) sounds.check();
            if (g.isGameOver()) sounds.gameOver();
            historyRef.current.push(g.fen());
            updateState({
              lastMove: { from: state.selectedSquare, to: square },
              selectedSquare: null,
              possibleMoves: [],
            });
            if (mode === 'ai' && !g.isGameOver()) {
              makeAIMove();
            }
            return;
          }
        } catch {
          sounds.illegal();
        }
      }
    }

    // Select a piece
    if (piece && piece.color === g.turn()) {
      const moves = g.moves({ square, verbose: true });
      setState(prev => ({
        ...prev,
        selectedSquare: square,
        possibleMoves: moves.map(m => m.to as Square),
      }));
    } else {
      setState(prev => ({ ...prev, selectedSquare: null, possibleMoves: [] }));
    }
  }, [state.selectedSquare, state.possibleMoves, state.isGameOver, state.aiThinking, mode, updateState, makeAIMove]);

  const undo = useCallback(() => {
    if (mode !== 'local') return;
    gameRef.current.undo();
    historyRef.current.pop();
    updateState({ selectedSquare: null, possibleMoves: [], lastMove: null });
  }, [mode, updateState]);

  const reset = useCallback(() => {
    gameRef.current.reset();
    historyRef.current = [];
    setState({
      fen: gameRef.current.fen(),
      turn: 'w',
      isCheck: false,
      isCheckmate: false,
      isStalemate: false,
      isDraw: false,
      isGameOver: false,
      selectedSquare: null,
      possibleMoves: [],
      lastMove: null,
      moveHistory: [],
      capturedPieces: { w: [], b: [] },
      whiteTime: initialTime,
      blackTime: initialTime,
      aiThinking: false,
      moveCount: 0,
    });
  }, [initialTime]);

  return { state, selectSquare, undo, reset, game: gameRef.current };
}
