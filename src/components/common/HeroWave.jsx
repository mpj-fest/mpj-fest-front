export default function HeroWave({ className = "" }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 1440 72" preserveAspectRatio="none" className={`mpj-hero-wave pointer-events-none block h-7 w-full shrink-0 sm:h-11 lg:h-14 ${className}`}>
      <path className="fill-fest-canvas" d="M0 34C249 76 483 65 729 46S1182 8 1440 43V72H0Z" />
    </svg>
  );
}
