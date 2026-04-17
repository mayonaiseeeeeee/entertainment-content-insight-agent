import { useState } from 'react';

interface CopyButtonProps {
  getText: () => string;
}

export default function CopyButton({ getText }: CopyButtonProps) {
  const [state, setState] = useState<'idle' | 'copied'>('idle');

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(getText());
      setState('copied');
      setTimeout(() => setState('idle'), 1500);
    } catch {
      // Clipboard unavailable — silently ignore
    }
  }

  return (
    <button
      onClick={handleCopy}
      className={`
        text-[10px] font-medium uppercase tracking-widest px-2 py-0.5 rounded border
        transition-colors duration-100 flex-shrink-0
        ${state === 'copied'
          ? 'border-emerald-700/60 text-emerald-500 bg-emerald-500/5'
          : 'border-zinc-800 text-zinc-600 hover:border-zinc-700 hover:text-zinc-400 bg-transparent'}
      `}
    >
      {state === 'copied' ? 'Copied' : 'Copy'}
    </button>
  );
}
