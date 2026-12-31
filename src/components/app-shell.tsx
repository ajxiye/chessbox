"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavItem = {
  href: string;
  label: string;
  icon: "play" | "puzzle" | "learn" | "analysis" | "community" | "settings";
};

const primaryNav: NavItem[] = [
  { href: "/", label: "Play", icon: "play" },
  { href: "/puzzles/", label: "Puzzles", icon: "puzzle" },
  { href: "/learn/", label: "Learn", icon: "learn" },
  { href: "/analysis/", label: "Analysis", icon: "analysis" },
  { href: "/community/", label: "Community", icon: "community" },
];

const iconPaths: Record<NavItem["icon"], ReactNode> = {
  play: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  puzzle: <path d="M9 4.5a2.5 2.5 0 1 1 5 0v2h3a1.5 1.5 0 0 1 1.5 1.5v3h-2a2.5 2.5 0 1 0 0 5h2v3a1.5 1.5 0 0 1-1.5 1.5h-3v-2a2.5 2.5 0 1 0-5 0v2h-3A1.5 1.5 0 0 1 4.5 19v-3h2a2.5 2.5 0 1 0 0-5h-2V8A1.5 1.5 0 0 1 6 6.5h3z" />,
  learn: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5V22M8 7h8M8 11h8" /></>,
  analysis: <><path d="M4 19V5M4 19h17" /><path d="m7 15 4-4 3 2 6-7" /><circle cx="7" cy="15" r="1" /><circle cx="11" cy="11" r="1" /><circle cx="14" cy="13" r="1" /><circle cx="20" cy="6" r="1" /></>,
  community: <><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" /><circle cx="10" cy="7.5" r="3.5" /><path d="M17 4.5a3.5 3.5 0 0 1 0 6.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1 1.9-1.7 2.9-2.2-.5-.2.1-1.4.8-.5 2.2h-3.4l-.5-2.2-1.4-.8-.2-.1-2.2.5-1.7-2.9 1.1-1.9.1-.1v-1.7l-.1-.1-1.1-1.9 1.7-2.9 2.2.5.2-.1 1.4-.8.5-2.2h3.4l.5 2.2 1.4.8.2.1 2.2-.5 1.7 2.9-1.1 1.9-.1.1z" transform="translate(0 -1)" /></>,
};

function NavIcon({ name }: { name: NavItem["icon"] }) {
  return (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {iconPaths[name]}
    </svg>
  );
}

export function AppShell({ children, section }: { children: ReactNode; section: string }) {
  const pathname = usePathname();

  return (
    <div className="site-backdrop">
      <div className="app-shell">
        <aside className="sidebar" aria-label="Main navigation">
          <Link className="brand-lockup" href="/" aria-label="ChessBox home">
            <span className="brand-mark"><img src={(process.env.NEXT_PUBLIC_BASE_PATH || "") + "/brand/chessbox-mark.svg"} alt="" /></span>
            <span className="brand-name">chessbox</span>
          </Link>
          <div className="sidebar-label">PLAY</div>
          <nav className="nav-list">
            {primaryNav.map((item) => {
              const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href.replace(/\/$/, ""));
              return (
                <Link className={"nav-link" + (active ? " active" : "")} href={item.href} key={item.href} aria-current={active ? "page" : undefined}>
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="sidebar-spacer" />
          <Link className={"nav-link settings-link" + (pathname.startsWith("/settings") ? " active" : "")} href="/settings/">
            <NavIcon name="settings" />
            <span>Settings</span>
          </Link>
          <div className="sidebar-footer">
            <span className="online-dot" />
            <span>Free forever</span>
          </div>
        </aside>
        <main className="main-area">
          <header className="topbar">
            <div className="breadcrumbs">
              <span className="breadcrumb-root">CHESSBOX</span>
              <span className="breadcrumb-slash">/</span>
              <strong>{section}</strong>
            </div>
            <div className="topbar-right">
              <span className="topbar-note"><span className="online-dot" /> Open source chess</span>
              <div className="profile-chip"><span className="profile-initial">A</span><span>Guest</span></div>
            </div>
          </header>
          <div className="page-content">{children}</div>
        </main>
      </div>
    </div>
  );
}
