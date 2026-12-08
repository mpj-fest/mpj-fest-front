export default function LoadingDots({ className = "" }) {
  return (
    <span aria-hidden="true" className={`inline-flex shrink-0 items-center gap-1 ${className}`}>
      {["bg-green-600", "bg-primary", "bg-secondary"].map((tone, i) => (
        <span key={tone} className={`size-1.5 rounded-full ${tone} motion-safe:animate-pulse`} style={{ animationDelay: `${i * 180}ms` }} />
      ))}
    </span>
  );
}
