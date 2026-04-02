interface BriefDigestProps {
  digest: string[];
}

export default function BriefDigest({ digest }: BriefDigestProps) {
  if (!digest || digest.length === 0) return null;

  return (
    <div className="bg-[var(--bg-secondary)] border-l-4 border-[var(--accent)] p-6 mb-12 shadow-sm rounded-r-lg">
      <h3 className="uppercase tracking-widest text-xs font-semibold text-[var(--accent)] mb-4">
        Brief Digest
      </h3>
      <ul className="space-y-3 font-sans text-[var(--text-secondary)] text-sm leading-relaxed">
        {digest.map((bullet, idx) => (
          <li key={idx} className="flex gap-3">
            <span className="text-[var(--accent)] font-bold mt-0.5">•</span>
            {bullet}
          </li>
        ))}
      </ul>
    </div>
  );
}
