"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { Button, Stamp } from "@/components/ui";
import { inr } from "@/lib/util";
import { useStore } from "@/store/useStore";

const CHIPS = [100, 500, 1000];

/**
 * "Add money to campus wallet" — a simulated UPI top-up. Generates a UPI
 * deep-link QR (via the `qrcode` package) that regenerates as the amount
 * changes; "paying" it just calls addFunds() since everything here is mock.
 */
export default function Wallet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const currentUserId = useStore((s) => s.currentUserId);
  const getUser = useStore((s) => s.getUser);
  const addFunds = useStore((s) => s.addFunds);
  const currentUser = getUser(currentUserId);
  const balance = currentUser?.balance ?? 0;

  const [amount, setAmount] = useState(500);
  const [custom, setCustom] = useState("");
  const [qr, setQr] = useState<string | null>(null);
  const [qrFailed, setQrFailed] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const [payId, setPayId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setDone(null);
      setPayId(null);
      return;
    }
  }, [open]);

  // Fresh payment id whenever the modal opens or the amount changes —
  // so the QR (and the relay entry it points at) always matches what's
  // currently on screen.
  useEffect(() => {
    if (!open || amount <= 0) return;
    setPayId(crypto.randomUUID());
  }, [open, amount]);

  useEffect(() => {
    if (!open || amount <= 0 || !payId) return;
    let cancelled = false;
    setQrFailed(false);
    const payUrl = `${window.location.origin}/pay?id=${payId}&amt=${amount}&u=${currentUserId}&n=${encodeURIComponent(
      currentUser?.name ?? "your",
    )}`;
    import("qrcode")
      .then((QRCode) => QRCode.toDataURL(payUrl, { margin: 1, width: 220 }))
      .then((url) => {
        if (!cancelled) setQr(url);
      })
      .catch(() => {
        if (!cancelled) {
          setQr(null);
          setQrFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [open, amount, payId, currentUserId, currentUser?.name]);

  // Poll the relay for this payment id while the modal is open and unpaid.
  useEffect(() => {
    if (!open || !payId || done !== null) return;
    let cancelled = false;
    let credited = false;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/pay?id=${payId}`);
        const data: unknown = await res.json();
        if (cancelled || credited) return;
        if (
          typeof data === "object" &&
          data !== null &&
          (data as Record<string, unknown>).status === "paid"
        ) {
          const paidAmount = (data as Record<string, unknown>).amount;
          const creditAmount = typeof paidAmount === "number" && paidAmount > 0 ? paidAmount : amount;
          credited = true;
          addFunds(creditAmount);
          setDone(creditAmount);
        }
      } catch {
        /* transient fetch failure — try again on next tick */
      }
    }, 2000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [open, payId, done, amount, addFunds]);

  function pick(v: number) {
    setAmount(v);
    setCustom("");
  }

  function onCustomChange(v: string) {
    setCustom(v);
    const n = parseInt(v, 10);
    if (!isNaN(n) && n > 0) setAmount(n);
  }

  function pay() {
    if (done !== null) return;
    addFunds(amount);
    setDone(amount);
    setTimeout(() => {
      onClose();
    }, 1200);
  }

  return (
    <Modal open={open} onClose={onClose} title="Add money to campus wallet">
      <div className="flex items-center justify-between rounded-xl border border-[color:var(--color-line)] bg-coffee-2 p-3.5">
        <span className="text-sm text-champagne/70">Current balance</span>
        <span className="tnum font-serif-face text-xl font-medium text-champagne">{inr(balance)}</span>
      </div>

      {done !== null ? (
        <div className="mt-5 rounded-xl border border-champagne/30 bg-champagne/5 p-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-champagne/15 text-champagne">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="mt-3 font-serif-face text-lg text-champagne font-medium">
            Received {inr(done)} — wallet credited
          </p>
          <p className="mt-1 text-xs text-champagne/70">
            Balance: {inr(balance)}
          </p>
        </div>
      ) : (
        <>
          <Stamp className="mt-5 block">Amount</Stamp>
          <div className="mt-2 flex flex-wrap gap-2">
            {CHIPS.map((c) => (
              <button
                key={c}
                onClick={() => pick(c)}
                className={
                  "tnum rounded-full border px-4 py-1.5 text-sm font-medium transition-colors " +
                  (amount === c && custom === ""
                    ? "border-whiskey bg-whiskey/10 text-whiskey"
                    : "border-[color:var(--color-line-strong)] text-champagne/80 hover:border-whiskey hover:text-whiskey")
                }
              >
                {inr(c)}
              </button>
            ))}
            <input
              type="number"
              min={1}
              value={custom}
              onChange={(e) => onCustomChange(e.target.value)}
              placeholder="Custom ₹"
              className="tnum w-28 rounded-full border border-[color:var(--color-line-strong)] bg-coffee-2 px-4 py-1.5 text-sm text-champagne placeholder:text-champagne/45 focus:border-whiskey focus:outline-none"
            />
          </div>

          <Stamp className="mt-5 block">Scan to pay</Stamp>
          <div className="mt-2 flex flex-col items-center gap-2 rounded-xl border border-[color:var(--color-line)] bg-white p-5">
            {qr ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={qr} alt="UPI QR code" width={180} height={180} className="rounded-lg" />
            ) : (
              <div className="grid h-[180px] w-[180px] place-items-center rounded-lg border border-dashed border-[color:var(--color-line-strong)] bg-coffee-2 text-center text-xs text-champagne/50">
                {qrFailed ? "QR unavailable — simulated payment still works" : "Generating QR…"}
              </div>
            )}
            <p className="text-center text-xs text-champagne/60">Scan with your phone camera to pay (same Wi-Fi)</p>
          </div>

          <Button onClick={pay} size="lg" className="mt-5 w-full" disabled={amount <= 0}>
            I&apos;ve paid — add {inr(amount)}
          </Button>
        </>
      )}
    </Modal>
  );
}
