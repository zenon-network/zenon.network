import { useEffect, useState } from 'preact/hooks';

const QUICK_ITEMS = [
  { label: 'Dual-Ledger Visualizer', href: '#architecture', tag: 'Section' },
  { label: 'Dual-Coin & Plasma Simulator', href: '#tokenomics', tag: 'Section' },
  { label: 'Syrius Wallet Download', href: '#syrius', tag: 'Section' },
  { label: 'Network Participation Roles', href: '#participation', tag: 'Section' },
  { label: 'Extension Chains & BTC Interop', href: '#interoperability', tag: 'Section' },
  { label: 'Developer Quickstart & SDKs', href: '#developers', tag: 'Section' },
  { label: 'Live GitHub Activity Pulse', href: '#github', tag: 'Section' },
  { label: 'Ecosystem Directory', href: '#ecosystem', tag: 'Section' },
];

export default function QuickJump() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    window.addEventListener('zenon:open-quickjump', onOpen);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('zenon:open-quickjump', onOpen);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  if (!open) return null;

  return (
    <div
      class="fixed inset-0 z-[80] flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Jump navigation"
      onClick={() => setOpen(false)}
    >
      <div
        class="surface-card w-full max-w-lg overflow-hidden p-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="flex items-center justify-between border-b border-[var(--border-subtle)] px-2 pb-2.5 mb-2">
          <span class="text-ledger">Quick Jump</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            class="kbd-hint cursor-pointer"
            aria-label="Close quick jump"
          >
            ESC
          </button>
        </div>
        <ul class="space-y-1">
          {QUICK_ITEMS.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                class="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--fg-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              >
                <span>{item.label}</span>
                <span class="text-ledger">{item.tag}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
