# ChessBox

A free, open-source chess platform in progress.

ChessBox is being rebuilt around a simple idea: serious chess tools should feel welcoming, quick and enjoyable to use. The interface is deliberately warm and tactile rather than futuristic. The board uses CBurnett artwork, warm amber and ivory squares, a quiet charcoal frame and restrained motion.

## Current direction

- A clean, competitive play workspace.
- A custom chessboard renderer with short, controlled piece movement.
- Legal chess rules through chess.js.
- CBurnett pieces bundled locally.
- Static deployment to GitHub Pages for the early frontend.
- No ads, subscriptions, premium tiers or tracking by default.

## Current state

The first rebuild milestone is a local chessboard experience. It supports legal moves, captures, castling, en passant, promotion, check/checkmate/draw detection, move history, undo, board flipping and FEN/PGN copying.

Online accounts, matchmaking, ratings, chat, tournaments, cloud games and server-side anti-cheat are not part of this static frontend yet. They will need a separate backend and operational hosting plan. The interface must not pretend those systems exist before they are implemented.

## Technology

- Next.js App Router with static export
- React and TypeScript
- chess.js for legal chess rules
- Original CBurnett SVG pieces from Lichess
- Plain CSS with no UI framework or animation-heavy chessboard dependency

## Run locally

Requirements: Node.js 22 or newer and npm.

1. Clone this repository.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open http://localhost:3000.

## Build for GitHub Pages

Run:

`GITHUB_PAGES=true npm run build`

The static website is generated in `out/`. The GitHub Actions workflow deploys it to:

https://ajxiye.github.io/chessbox/

In repository settings, set Pages → Build and deployment → Source to GitHub Actions.

## Project structure

- `src/app/`: routes, metadata and global styles.
- `src/components/`: shared application shell and play experience.
- `src/lib/`: chess rules helpers and board presentation models.
- `public/pieces/cburnett/`: locally bundled CBurnett SVG artwork.
- `docs/`: product direction and architecture notes.

## Open source

ChessBox's original source code is licensed under the MIT License. Third-party assets and packages retain their own licences. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

ChessBox is intended to remain free to use. Hosting and server infrastructure may have operating costs; the project will document those honestly rather than hiding them behind paid feature tiers.
