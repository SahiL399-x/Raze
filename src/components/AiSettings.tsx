"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";
import { Button, Stamp } from "@/components/ui";
import { getApiKey, setApiKey } from "@/lib/ai";

export default function AiSettings({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [key, setKey] = useState("");
  useEffect(() => {
    if (open) setKey(getApiKey());
  }, [open]);

  return (
    <Modal open={open} onClose={onClose} title="AI enrichment (optional)">
      <p className="text-sm leading-relaxed text-champagne/75">
        Campus Circular works fully offline — the intent engine and condition tracking need no network. Paste an
        Anthropic API key to <span className="font-semibold text-champagne">enrich</span> two things: free-form need parsing and
        damage assessment. It’s stored only in your browser’s localStorage and never leaves this device except to call
        the model directly.
      </p>

      <Stamp className="mt-5 block">Anthropic API key</Stamp>
      <input
        type="password"
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder="sk-ant-…"
        className="mt-2 w-full rounded-xl border border-[color:var(--color-line-strong)] bg-coffee-2 p-3 font-mono text-sm text-champagne placeholder:text-champagne/45 focus:border-whiskey focus:outline-none"
      />
      <p className="mt-2 text-xs text-champagne/60">
        Calls fall back silently after 4s — the demo never waits on the network.
      </p>

      <div className="mt-5 flex gap-2">
        <Button
          className="flex-1"
          onClick={() => {
            setApiKey(key);
            onClose();
          }}
        >
          Save key
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            setApiKey("");
            setKey("");
          }}
        >
          Clear
        </Button>
      </div>
    </Modal>
  );
}
