import { Chess, Move } from 'chess.js';

const PIECE_VALUES: Record<string, number> = {
  p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000,
};

const POSITION_BONUS: Record<string, number[][]> = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 25, 25, 10, 5, 5],
    [0, 0, 0, 20, 20, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -20, -20, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 10, 15, 15, 10, 0, -30],
    [-30, 5, 15, 20, 20, 15, 5, -30],
    [-30, 0, 15, 20, 20, 15, 0, -30],
    [-30, 5, 10, 15, 15, 10, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 5, 5, 10, 10, 5, 5, -10],
    [-10, 0, 10, 10, 10, 10, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 5, 0, 0, 0, 0, 5, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [5, 10, 10, 10, 10, 10, 10, 5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 5, 5, 0, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20],
  ],
};

const CHECKMATE_SCORE = 100000;
const SEARCH_LIMITS = {
  easy: { depth: 1, maxNodes: 400 },
  medium: { depth: 2, maxNodes: 2200 },
  hard: { depth: 3, maxNodes: 6500 },
} as const;

interface SearchBudget {
  nodes: number;
  maxNodes: number;
}

function evaluateBoard(game: Chess): number {
  if (game.isCheckmate()) {
    return game.turn() === 'w' ? -CHECKMATE_SCORE : CHECKMATE_SCORE;
  }

  if (game.isDraw()) {
    return 0;
  }

  let score = 0;
  const board = game.board();

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;

      const val = PIECE_VALUES[piece.type] || 0;
      const posBonus = POSITION_BONUS[piece.type];
      const bonus = posBonus
        ? piece.color === 'w'
          ? posBonus[r][c]
          : posBonus[7 - r][c]
        : 0;

      score += piece.color === 'w' ? val + bonus : -(val + bonus);
    }
  }

  return score;
}

function scoreMove(move: Move): number {
  let score = 0;

  if (move.captured) {
    score += (PIECE_VALUES[move.captured] || 0) * 10 - (PIECE_VALUES[move.piece] || 0);
  }

  if (move.promotion) {
    score += PIECE_VALUES[move.promotion] || 0;
  }

  if (move.flags.includes('k') || move.flags.includes('q')) {
    score += 50;
  }

  if (move.san.includes('+')) {
    score += 35;
  }

  if (move.san.includes('#')) {
    score += 1000;
  }

  return score;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => scoreMove(b) - scoreMove(a));
}

function minimax(
  game: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
  budget: SearchBudget,
): number {
  budget.nodes += 1;

  if (depth === 0 || game.isGameOver() || budget.nodes >= budget.maxNodes) {
    return evaluateBoard(game);
  }

  const moves = orderMoves(game.moves({ verbose: true }) as Move[]);

  if (isMaximizing) {
    let maxEval = -Infinity;

    for (const move of moves) {
      game.move(move);
      const evalScore = minimax(game, depth - 1, alpha, beta, false, budget);
      game.undo();

      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha || budget.nodes >= budget.maxNodes) break;
    }

    return maxEval;
  }

  let minEval = Infinity;

  for (const move of moves) {
    game.move(move);
    const evalScore = minimax(game, depth - 1, alpha, beta, true, budget);
    game.undo();

    minEval = Math.min(minEval, evalScore);
    beta = Math.min(beta, evalScore);
    if (beta <= alpha || budget.nodes >= budget.maxNodes) break;
  }

  return minEval;
}

export function getBestMove(fen: string, difficulty: 'easy' | 'medium' | 'hard'): Move | null {
  const game = new Chess(fen);
  const moves = orderMoves(game.moves({ verbose: true }) as Move[]);

  if (moves.length === 0) return null;

  if (difficulty === 'easy' && Math.random() < 0.55) {
    return moves[Math.floor(Math.random() * Math.min(moves.length, 6))];
  }

  const { depth, maxNodes } = SEARCH_LIMITS[difficulty];
  const budget: SearchBudget = { nodes: 0, maxNodes };
  const isWhiteTurn = game.turn() === 'w';

  let bestMove = moves[0];
  let bestEval = isWhiteTurn ? -Infinity : Infinity;

  for (const move of moves) {
    game.move(move);
    const evalScore = minimax(game, depth - 1, -Infinity, Infinity, game.turn() === 'w', budget);
    game.undo();

    if (isWhiteTurn) {
      if (evalScore > bestEval) {
        bestEval = evalScore;
        bestMove = move;
      }
    } else if (evalScore < bestEval) {
      bestEval = evalScore;
      bestMove = move;
    }

    if (budget.nodes >= budget.maxNodes || Math.abs(bestEval) >= CHECKMATE_SCORE) {
      break;
    }
  }

  if (difficulty === 'medium' && Math.random() < 0.08) {
    return moves[Math.floor(Math.random() * Math.min(moves.length, 4))];
  }

  return bestMove;
}
