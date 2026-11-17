import { useEffect, useState } from "react";

export function AgencyLogo({ src, name, className = "" }: { src: string; name: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return null;
  return <img src={src} alt={`${name || "Agency"} logo`} onError={() => setFailed(true)} className={`h-12 w-24 shrink-0 object-contain ${className}`} />;
}