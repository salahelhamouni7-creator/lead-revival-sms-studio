const LAUNCHBUFF_URL = "https://launchbuff.com/products/deadlead-ai-p6srj6";
const LAUNCHBUFF_BADGE = "https://launchbuff.com/badge-featured-dark.svg";

export function LaunchBuffBadge() {
  return (
    <a
      href={LAUNCHBUFF_URL}
      target="_blank"
      rel="noopener noreferrer"
      title="Featured on LaunchBuff"
      className="inline-flex transition-opacity hover:opacity-80"
    >
      <img
        src={LAUNCHBUFF_BADGE}
        alt="Featured on LaunchBuff"
        width={256}
        height={80}
        loading="lazy"
        decoding="async"
        className="h-auto w-44 max-w-full rounded-lg"
      />
    </a>
  );
}
