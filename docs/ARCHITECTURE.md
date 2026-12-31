# Architecture

## Current frontend

ChessBox starts as a static Next.js application so the public site can deploy to GitHub Pages without paid hosting.

- App Router owns routes and page metadata.
- AppShell owns navigation and global application chrome.
- ChessBoard owns the local board interaction and presentation state.
- chess.js validates every move and owns the game state.
- CBurnett SVG files are served from public/pieces/cburnett.

## Chess state

The Chess instance is the source of truth. The React UI mirrors the FEN to trigger renders and keeps stable visual piece IDs so a moving piece can animate between squares. Never implement chess legality in the presentation layer.

## Planned backend boundary

Static hosting cannot securely provide accounts, live matchmaking, rated games, chat or anti-cheat. Those features will require a separate service. Keep the future backend API behind a typed client boundary rather than putting network calls directly into board components.

## Future modules

- identity: accounts, sessions, privacy and profile settings.
- matchmaking: seek queue, pairing and game creation.
- realtime: WebSocket game events, clocks and reconnect handling.
- ratings: rating periods, provisional ratings and anti-abuse checks.
- analysis: Stockfish workers, game review and position exploration.
- training: puzzle delivery, attempts and progress.
- community: friends, clubs, tournaments and moderation.
- storage: PGN/FEN archives and user studies.

Start as a modular monolith when the backend arrives. Split services only when real load or deployment constraints justify it.
