import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[color:var(--color-line)]">
      <div className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-3xl leading-none text-champagne">Campus Circular</p>
            <p className="mt-2 max-w-sm text-sm text-champagne/50">
              From ownership to access — why buy what someone nearby already has?
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-champagne/60">
            <Link href="/browse" data-cursor className="hover:text-whiskey">Browse</Link>
            <Link href="/exchanges" data-cursor className="hover:text-whiskey">Exchanges</Link>
            <Link href="/community-requests" data-cursor className="hover:text-whiskey">Community requests</Link>
            <Link href="/impact" data-cursor className="hover:text-whiskey">Impact</Link>
            <Link href="/admin" data-cursor className="hover:text-whiskey">Admin</Link>
          </nav>
        </div>
        <div className="rule mt-8" />
        <p className="mt-6 text-xs text-champagne/35">
          WebFusion 2.0 · TSEC · A frontend simulation — all payments, approvals and settlements are mock.
        </p>
      </div>
    </footer>
  );
}
