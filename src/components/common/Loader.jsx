
import { LoaderCircle } from 'lucide-react';

export default function Loader({ label = 'Loading…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="
        flex min-h-[45vh]
        flex-col items-center justify-center
        gap-3
        text-sm text-stone-500
      "
    >
      <LoaderCircle
        size={25}
        strokeWidth={1.6}
        className="animate-spin text-[#9a7041]"
        aria-hidden="true"
      />

      <span>{label}</span>
    </div>
  );
}
