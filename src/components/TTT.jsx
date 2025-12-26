import React, { useMemo, useState, useEffect } from "react";

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [isVsCpu, setIsVsCpu] = useState(false);
  const [history, setHistory] = useState([]);
  const [scores, setScores] = useState({ X: 0, O: 0, Draws: 0 });

  const lines = useMemo(
    () => [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ],
    []
  );

  const { winner, winningLine, isDraw } = useMemo(
    () => getOutcome(board, lines),
    [board, lines]
  );

  useEffect(() => {
    if (!isVsCpu) return;
    if (winner || isDraw) return;
    const current = xIsNext ? "X" : "O";
    if (current === "O") {
      const move = pickCpuMove(board, lines);
      if (move != null) {
        const t = setTimeout(() => handleMove(move), 500);
        return () => clearTimeout(t);
      }
    }
  }, [board, xIsNext, isVsCpu, winner, isDraw, lines]);

  function handleMove(index) {
    if (winner || board[index]) return;
    const next = board.slice();
    next[index] = xIsNext ? "X" : "O";
    setBoard(next);
    setXIsNext(!xIsNext);
    setHistory((h) => [...h, index]);
  }

  function undo() {
    if (!history.length || winner) return;
    const last = history[history.length - 1];
    const prev = board.slice();
    prev[last] = null;
    setBoard(prev);
    setXIsNext(!xIsNext);
    setHistory((h) => h.slice(0, -1));
  }

  function hardReset() {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setHistory([]);
  }

  useEffect(() => {
    if (winner) setScores((s) => ({ ...s, [winner]: s[winner] + 1 }));
    else if (isDraw) setScores((s) => ({ ...s, Draws: s.Draws + 1 }));
  }, [winner, isDraw]);

  const status = winner
    ? `Winner: ${winner}`
    : isDraw
    ? "It's a Draw!"
    : `Turn: ${xIsNext ? "X" : "O"}`;

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#78C841]/10 via-[#B4E50D]/10 to-[#437057]/10 text-[#2C3E2F] flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-sm md:max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 mb-4 md:mb-6">
          <h1 className="text-xl md:text-2xl font-bold text-[#3E5F44]">
            Tic-Tac-Toe
          </h1>

          <div className="flex items-center gap-2">
            <ModeToggle isVsCpu={isVsCpu} setIsVsCpu={setIsVsCpu} onReset={hardReset} />
            <button
              onClick={hardReset}
              className="px-3 py-1.5 rounded-lg bg-[#B4E50D] hover:bg-[#78C841] text-[#2C3E2F] font-medium text-sm md:text-base transition-all duration-300"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Scoreboard */}
        <div className="grid grid-cols-3 gap-2 md:gap-3 mb-4 md:mb-6">
          <ScoreCard label="X" value={scores.X} accent="text-[#78C841]" />
          <ScoreCard label="Draws" value={scores.Draws} accent="text-[#437057]" />
          <ScoreCard label="O" value={scores.O} accent="text-[#B4E50D]" />
        </div>

        {/* Game Card */}
        <div className="rounded-xl border border-[#3E5F44]/40 bg-white shadow-md p-3 md:p-5">
          <div className="flex items-center justify-between mb-3 md:mb-4">
            <div className="text-sm md:text-base font-medium text-[#2C3E2F]">{status}</div>
            <button
              onClick={undo}
              disabled={!history.length || !!winner}
              className="px-2 md:px-3 py-1 md:py-1.5 rounded-lg bg-[#B4E50D]/60 text-[#2C3E2F] font-medium text-xs md:text-sm disabled:opacity-40 hover:bg-[#78C841]/70 transition-all duration-300"
            >
              Undo
            </button>
          </div>

          {/* Board */}
          <div className="grid grid-cols-3 gap-2 md:gap-3">
            {board.map((cell, idx) => {
              const isWinningCell = winningLine?.includes(idx);
              const isCurrentTurnCell =
                !cell && ((xIsNext && !winner) || (!xIsNext && !winner));

              return (
                <button
                  key={idx}
                  onClick={() => handleMove(idx)}
                  disabled={!!cell || !!winner || (isVsCpu && !xIsNext)}
                  className={`relative aspect-square w-full rounded-lg border font-extrabold text-3xl md:text-4xl transition-all duration-300
                    ${cell ? "cursor-not-allowed" : "hover:scale-105 hover:shadow-lg hover:shadow-[#78C841]/50"}
                    ${isWinningCell ? "bg-[#78C841]/50 border-[#78C841] shadow-[0_0_15px_3px_#78C841]" : "bg-[#B4E50D]/10 border-[#437057]/40"}
                    `}
                >
                  {cell === "X" && (
                    <span
                      className={`text-[#78C841] ${
                        isWinningCell
                          ? "animate-pulse"
                          : xIsNext
                          ? "animate-bounce"
                          : ""
                      }`}
                    >
                      X
                    </span>
                  )}
                  {cell === "O" && (
                    <span
                      className={`text-[#B4E50D] ${
                        isWinningCell
                          ? "animate-pulse"
                          : !xIsNext
                          ? "animate-bounce"
                          : ""
                      }`}
                    >
                      O
                    </span>
                  )}
                  {isCurrentTurnCell && !cell && !winner && (
                    <span className="absolute inset-0 animate-pulse bg-[#78C841]/10 rounded-lg" />
                  )}
                </button>
              );
            })}
          </div>

          {(winner || isDraw) && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="text-sm md:text-base font-medium text-[#2C3E2F]">
                {winner ? `${winner} Wins!` : "It's a Draw!"}
              </div>
              <button
                onClick={hardReset}
                className="px-3 md:px-4 py-1.5 rounded-lg bg-[#78C841] hover:bg-[#2C3E2F] text-white font-medium text-sm md:text-base transition-all duration-300"
              >
                Play again
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ModeToggle({ isVsCpu, setIsVsCpu, onReset }) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex rounded-lg overflow-hidden border border-[#3E5F44]/40 bg-[#B4E50D]/20 text-xs md:text-sm">
        <button
          onClick={() => {
            setIsVsCpu(false);
            onReset();
          }}
          className={`px-2 md:px-3 py-1 md:py-1.5 font-medium ${
            !isVsCpu ? "bg-[#78C841] text-white" : "text-[#437057]"
          } transition-all duration-300`}
        >
          2 Players
        </button>
        <button
          onClick={() => {
            setIsVsCpu(true);
            onReset();
          }}
          className={`px-2 md:px-3 py-1 md:py-1.5 font-medium ${
            isVsCpu ? "bg-[#78C841] text-white" : "text-[#437057]"
          } transition-all duration-300`}
        >
          VS CPU
        </button>
      </div>
    </div>
  );
}

function ScoreCard({ label, value, accent }) {
  return (
    <div className="rounded-lg p-2 md:p-3 border border-[#437057]/30 bg-[#B4E50D]/10 text-center shadow-sm">
      <div className={`text-xs md:text-sm uppercase tracking-wide ${accent} mb-1`}>{label}</div>
      <div className={`text-lg md:text-xl font-bold ${accent}`}>{value}</div>
    </div>
  );
}

function getOutcome(board, lines) {
  for (const [a, b, c] of lines) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winningLine: [a, b, c], isDraw: false };
    }
  }
  const isDraw = board.every(Boolean);
  return { winner: null, winningLine: null, isDraw };
}

function pickCpuMove(board, lines) {
  const empty = indices(board, null);
  if (!empty.length) return null;
  const winMove = findTacticalMove(board, lines, "O");
  if (winMove != null) return winMove;
  const blockMove = findTacticalMove(board, lines, "X");
  if (blockMove != null) return blockMove;
  const prefs = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  for (const p of prefs) if (board[p] == null) return p;
  return empty[0];
}

function findTacticalMove(board, lines, player) {
  for (const [a, b, c] of lines) {
    const line = [a, b, c];
    const marks = line.map((i) => board[i]);
    const countSelf = marks.filter((m) => m === player).length;
    const countEmpty = marks.filter((m) => m == null).length;
    if (countSelf === 2 && countEmpty === 1) {
      return line[marks.indexOf(null)];
    }
  }
  return null;
}

function indices(arr, val) {
  const res = [];
  for (let i = 0; i < arr.length; i++) if (arr[i] === val) res.push(i);
  return res;
}
