import { AppShell } from "@/components/app-shell";
import { ChessBoard } from "@/components/chess-board";

export function PlayScreen() {
  return (
    <AppShell section="Play">
      <ChessBoard />
    </AppShell>
  );
}
