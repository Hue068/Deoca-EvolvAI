import { useState } from 'react';

/** The company logo, only scaled proportionally. Falls back to a text placeholder. */
export default function Logo({ className }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className={`logo-placeholder ${className ?? ''}`} role="img" aria-label="Deo Ca Group">
        DEOCA GROUP
      </span>
    );
  }
  return <img src="/logo-deoca.png" alt="Deo Ca Group" className={className} onError={() => setFailed(true)} />;
}
