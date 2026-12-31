# Design direction

## Product feel

ChessBox should feel like a modern chess club and a polished competitive game client. Keep it lively, confident and welcoming. Avoid sci-fi dashboards, cyberpunk styling, neon glows, wireframe decoration, excessive gradients and ornamental motion.

## Visual language

- Deep charcoal application frame.
- Warm amber and ivory board squares.
- Muted lavender as a small brand accent, not a neon effect.
- Clear, compact typography and strong hierarchy.
- Rounded corners where they improve usability, not on every element.
- Real CBurnett SVG pieces, served locally.
- Short, purposeful movement transitions. No elastic bounce or long travel animation.
- Respect reduced-motion preferences.

## Board interaction

The custom renderer is intentionally separate from Chessground. chess.js is the source of truth for legal positions. The UI stores stable piece identities so a moving piece can transition between squares without replacing its DOM node. Selection, legal destinations, last move and promotion are rendered as simple board overlays.

The board currently uses click-to-select and click-to-move. Keep this interaction precise and add pointer-based dragging only when it can work equally well with mouse, touch and keyboard input.

## Layout

The desktop play screen uses a narrow vertical navigation, a dominant board column and a compact game-information panel. On smaller screens the information panel moves below the board and the navigation collapses to icons.
