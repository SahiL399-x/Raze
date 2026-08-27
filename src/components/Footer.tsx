import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-[color:var(--color-line)] bg-[#6d120b] text-[#f6f0d8]">
      <div className="mx-auto max-w-[1400px] px-5 py-12 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-display text-3xl leading-none text-[#f6f0d8]">Campus Circular</p>
            <p className="mt-2 max-w-sm text-sm text-[#f6f0d8]/75">
              From ownership to access — why buy what someone nearby already has?
            </p>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-[#f6f0d8]/80">
            <Link href="/browse" className="hover:text-white transition-colors">Browse</Link>
            <Link href="/exchanges" className="hover:text-white transition-colors">Exchanges</Link>
            <Link href="/community-requests" className="hover:text-white transition-colors">Community requests</Link>
            <Link href="/impact" className="hover:text-white transition-colors">Impact</Link>
            <Link href="/admin" className="hover:text-white transition-colors">Admin</Link>
          </nav>
        </div>
        <div className="mt-8 h-px bg-[#f6f0d8]/20" />
        <p className="mt-6 text-xs text-[#f6f0d8]/50">
          WebFusion 2.0 · TSEC · A frontend simulation — all payments, approvals and settlements are mock.
        </p>
      </div>
    </footer>
  );
}
