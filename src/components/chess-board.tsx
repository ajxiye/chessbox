"use client";

import { Chess, type Move, type Square } from "chess.js";
import { useMemo, useRef, useState } from "react";

type BoardPiece = {
  id: string;
  color: "w" | "b";
  type: string;
  square: Square;
};

type PromotionChoice = {
  from: Square;
  to: Square;
  color: "w" | "b";
};

const FILES = "abcdefgh";
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

function piecesFromGame(game: Chess): BoardPiece[] {
  return game.board().flatMap((rank, row) =>
    rank.flatMap((piece, col) => {
      if (!piece) return [];
      const square = (FILES[col] + String(8 - row)) as Square;
      return [{
        id: piece.color + piece.type + "-" + square,
        color: piece.color,
        type: piece.type,
        square,
      }];
    }),
  );
}

function displayPosition(square: Square, flipped: boolean) {
  const file = FILES.indexOf(square[0]);
  const rank = Number(square[1]);
  return flipped
    ? { col: 7 - file, row: rank - 1 }
    : { col: file, row: 8 - rank };
}

function squareAt(row: number, col: number, flipped: boolean): Square {
  const file = FILES[flipped ? 7 - col : col];
  const rank = flipped ? row + 1 : 8 - row;
  return (file + String(rank)) as Square;
}

function applyVisualMove(pieces: BoardPiece[], move: Move): BoardPiece[] {
  const moving = pieces.find((piece) => piece.square === move.from);
  if (!moving) return pieces;

  const isEnPassant = move.flags.includes("e");
  const capturedSquare = isEnPassant ? (move.to[0] + move.from[1]) : move.to;
  let next = pieces.filter((piece) => piece.id !== moving.id && piece.square !== capturedSquare);

  const movedPiece: BoardPiece = {
    ...moving,
    square: move.to,
    type: move.promotion || moving.type,
  };
  next = [...next, movedPiece];

  const isCastle = move.piece === "k" && Math.abs(FILES.indexOf(move.from[0]) - FILES.indexOf(move.to[0])) === 2;
  if (isCastle) {
    const rank = move.color === "w" ? "1" : "8";
    const kingSide = move.to[0] === "g";
    const rookFrom = ((kingSide ? "h" : "a") + rank) as Square;
    const rookTo = ((kingSide ? "f" : "d") + rank) as Square;
    next = next.map((piece) => piece.square === rookFrom ? { ...piece, square: rookTo } : piece);
  }

  return next;
}

function pieceSource(piece: BoardPiece) {
  return BASE_PATH + "/pieces/cburnett/" + piece.color + piece.type.toUpperCase() + ".svg";
}

function moveStatus(game: Chess) {
  if (game.isCheckmate()) return (game.turn() === "w" ? "Black" : "White") + " wins by checkmate";
  if (game.isStalemate()) return "Draw by stalemate";
  if (game.isDraw()) return "Game drawn";
  if (game.isCheck()) return (game.turn() === "w" ? "White" : "Black") + " is in check";
  return (game.turn() === "w" ? "White" : "Black") + " to move";
}

export function ChessBoard() {
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [pieces, setPieces] = useState<BoardPiece[]>(() => piecesFromGame(gameRef.current));
  const [selected, setSelected] = useState<Square | null>(null);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [showCoordinates, setShowCoordinates] = useState(true);
  const [promotion, setPromotion] = useState<PromotionChoice | null>(null);
  const [panelTab, setPanelTab] = useState<"moves" | "details">("moves");
  const [copied, setCopied] = useState<"fen" | "pgn" | null>(null);

  const game = gameRef.current;
  const history = game.history({ verbose: true });
  const legalTargets = useMemo(() => {
    if (!selected) return [];
    return game.moves({ square: selected, verbose: true }).map((move) => move.to);
  }, [selected, fen, game]);
  const status = moveStatus(game);
  const rows = Array.from({ length: 8 }, (_, row) =>
    Array.from({ length: 8 }, (_, col) => ({
      row,
      col,
      square: squareAt(row, col, flipped),
    })),
  );

  function refreshLastMove() {
    const currentHistory = game.history({ verbose: true });
    const last = currentHistory[currentHistory.length - 1];
    setLastMove(last ? { from: last.from, to: last.to } : null);
  }

  function commitMove(from: Square, to: Square, promote?: "q" | "r" | "b" | "n") {
    try {
      const move = game.move(promote ? { from, to, promotion: promote } : { from, to });
      if (!move) return;
      setPieces((current) => applyVisualMove(current, move));
      setLastMove({ from: move.from, to: move.to });
      setFen(game.fen());
      setSelected(null);
      setPromotion(null);
    } catch {
      setSelected(null);
      setPromotion(null);
    }
  }

  function handleSquareClick(square: Square) {
    if (game.isGameOver() || promotion) return;

    if (selected && legalTargets.includes(square)) {
      const options = game.moves({ square: selected, verbose: true }).filter((move) => move.to === square);
      if (options.some((move) => Boolean(move.promotion))) {
        setPromotion({
          from: selected,
          to: square,
          color: game.turn(),
        });
      } else {
        commitMove(selected, square);
      }
      return;
    }

    const clickedPiece = game.get(square);
    if (clickedPiece && clickedPiece.color === game.turn()) {
      setSelected(square);
    } else {
      setSelected(null);
    }
  }

  function undoMove() {
    if (promotion) setPromotion(null);
    const undone = game.undo();
    if (!undone) return;
    setPieces(piecesFromGame(game));
    setFen(game.fen());
    setSelected(null);
    refreshLastMove();
  }

  function startNewGame() {
    game.reset();
    setPieces(piecesFromGame(game));
    setFen(game.fen());
    setSelected(null);
    setLastMove(null);
    setPromotion(null);
    setFlipped(false);
  }

  async function copyPosition(kind: "fen" | "pgn") {
    const value = kind === "fen" ? game.fen() : game.pgn();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      window.setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(null);
    }
  }

  const movePairs = [];
  for (let index = 0; index < history.length; index += 2) {
    movePairs.push({
      number: Math.floor(index / 2) + 1,
      white: history[index]?.san || "",
      black: history[index + 1]?.san || "",
      current: index + 1 >= history.length,
    });
  }

  return (
    <div className="play-page">
      <div className="page-heading">
        <div>
          <div className="eyebrow">YOUR CHESS ROOM</div>
          <h1>Play chess</h1>
          <p>A clean board, proper chess rules, and room to think.</p>
        </div>
        <div className="session-label"><span className="session-dot" /> Local practice</div>
      </div>

      <div className="play-layout">
        <section className="board-column" aria-label="Chess game">
          <div className="player-strip opponent-strip">
            <div className="player-avatar black-avatar">B</div>
            <div className="player-copy">
              <strong>Black</strong>
              <span>Local player</span>
            </div>
            <span className="player-tag">BLACK</span>
          </div>

          <div className="board-wrap">
            <div className="board-coordinates-top" aria-hidden="true">
              {showCoordinates && FILES.split("").map((file, index) => <span key={file}>{flipped ? FILES[7 - index] : file}</span>)}
            </div>
            <div className="chessboard" role="group" aria-label="Chessboard">
              <div className="board-squares">
                {rows.flat().map(({ row, col, square }) => {
                  const light = (row + col) % 2 === 0;
                  const isSelected = selected === square;
                  const isLast = lastMove?.from === square || lastMove?.to === square;
                  const isTarget = legalTargets.includes(square);
                  const occupied = pieces.some((piece) => piece.square === square);
                  const rankLabel = col === 0 ? (flipped ? row + 1 : 8 - row) : null;
                  const fileLabel = row === 7 ? (flipped ? FILES[7 - col] : FILES[col]) : null;
                  return (
                    <button
                      key={square}
                      type="button"
                      className={"board-square " + (light ? "light" : "dark") + (isSelected ? " selected" : "") + (isLast ? " last-move" : "")}
                      style={{ left: (col * 12.5) + "%", top: (row * 12.5) + "%" }}
                      onClick={() => handleSquareClick(square)}
                      aria-label={"Square " + square}
                    >
                      {isTarget && <span className={occupied ? "capture-ring" : "move-dot"} />}
                      {showCoordinates && rankLabel !== null && <span className="coordinate rank-coordinate">{rankLabel}</span>}
                      {showCoordinates && fileLabel !== null && <span className="coordinate file-coordinate">{fileLabel}</span>}
                    </button>
                  );
                })}
              </div>
              <div className="board-pieces" aria-hidden="true">
                {pieces.map((piece) => {
                  const position = displayPosition(piece.square, flipped);
                  return (
                    <div
                      className={"board-piece" + (selected === piece.square ? " piece-selected" : "")}
                      key={piece.id}
                      style={{
                        left: (position.col * 12.5) + "%",
                        top: (position.row * 12.5) + "%",
                      }}
                    >
                      <img src={pieceSource(piece)} alt="" draggable={false} />
                    </div>
                  );
                })}
              </div>
              {promotion && (
                <div className="promotion-backdrop" role="dialog" aria-modal="true" aria-label="Choose promotion piece">
                  <div className="promotion-card">
                    <strong>Promote your pawn</strong>
                    <span>Choose a piece</span>
                    <div className="promotion-options">
                      {(["q", "r", "b", "n"] as const).map((type) => (
                        <button key={type} type="button" onClick={() => commitMove(promotion.from, promotion.to, type)} aria-label={"Promote to " + type}>
                          <img src={BASE_PATH + "/pieces/cburnett/" + promotion.color + type.toUpperCase() + ".svg"} alt={type} />
                        </button>
                      ))}
                    </div>
                    <button className="text-button" type="button" onClick={() => setPromotion(null)}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
            <div className="board-coordinates-bottom" aria-hidden="true">
              {showCoordinates && FILES.split("").map((file, index) => <span key={file}>{flipped ? FILES[7 - index] : file}</span>)}
            </div>
          </div>

          <div className="player-strip your-strip">
            <div className="player-avatar white-avatar">W</div>
            <div className="player-copy">
              <strong>White</strong>
              <span>You · Local player</span>
            </div>
            <span className="player-tag">WHITE</span>
          </div>
          <div className="board-status"><span className="status-turn-dot" />{status}</div>
        </section>

        <aside className="game-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">STANDARD CHESS</div>
              <h2>Game room</h2>
            </div>
            <span className="local-badge">LOCAL</span>
          </div>

          <div className="game-summary">
            <div className="summary-item"><span>Mode</span><strong>Practice</strong></div>
            <div className="summary-item"><span>Time control</span><strong>No clock</strong></div>
            <div className="summary-item"><span>Move</span><strong>{game.moveNumber()}</strong></div>
          </div>

          <div className="panel-tabs" role="tablist" aria-label="Game information">
            <button className={panelTab === "moves" ? "active" : ""} onClick={() => setPanelTab("moves")} role="tab" aria-selected={panelTab === "moves"}>Moves</button>
            <button className={panelTab === "details" ? "active" : ""} onClick={() => setPanelTab("details")} role="tab" aria-selected={panelTab === "details"}>Position</button>
          </div>

          {panelTab === "moves" ? (
            <div className="move-list" role="tabpanel">
              {movePairs.length === 0 ? (
                <div className="empty-moves">
                  <span className="empty-board-icon">♟</span>
                  <strong>Your game starts here</strong>
                  <span>Choose a piece and then a highlighted square.</span>
                </div>
              ) : (
                <table>
                  <thead><tr><th>#</th><th>White</th><th>Black</th></tr></thead>
                  <tbody>
                    {movePairs.map((pair) => (
                      <tr key={pair.number}>
                        <td>{pair.number}.</td>
                        <td className={pair.current && game.turn() === "b" ? "current-move" : ""}>{pair.white}</td>
                        <td className={pair.current && game.turn() === "w" ? "current-move" : ""}>{pair.black}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="position-details" role="tabpanel">
              <div className="detail-block">
                <span>FEN</span>
                <code>{fen}</code>
                <button className="subtle-button" type="button" onClick={() => copyPosition("fen")}>{copied === "fen" ? "Copied" : "Copy FEN"}</button>
              </div>
              <div className="detail-block">
                <span>PGN</span>
                <p>{history.length ? history.map((move) => move.san).join(" ") : "No moves recorded yet."}</p>
                <button className="subtle-button" type="button" onClick={() => copyPosition("pgn")}>{copied === "pgn" ? "Copied" : "Copy PGN"}</button>
              </div>
            </div>
          )}

          <div className="panel-divider" />
          <div className="control-heading">BOARD CONTROLS</div>
          <div className="control-grid">
            <button type="button" className="control-button" onClick={undoMove} disabled={history.length === 0}>
              <span className="control-icon">↶</span><span>Undo move</span>
            </button>
            <button type="button" className="control-button" onClick={() => setFlipped((value) => !value)}>
              <span className="control-icon">⇅</span><span>Flip board</span>
            </button>
            <button type="button" className="control-button" onClick={() => setShowCoordinates((value) => !value)}>
              <span className="control-icon">#</span><span>{showCoordinates ? "Hide coords" : "Show coords"}</span>
            </button>
            <button type="button" className="control-button" onClick={startNewGame}>
              <span className="control-icon">＋</span><span>New game</span>
            </button>
          </div>

          <div className="chat-placeholder">
            <div className="chat-placeholder-title"><span>Game chat</span><span className="chat-soon">ONLINE GAMES</span></div>
            <p>Player chat will be available when online games arrive. This board is currently local practice.</p>
          </div>
        </aside>
      </div>
      <div className="play-footnote">ChessBox is in active development. This is a local board, not an online match.</div>
    </div>
  );
}
