'use client';

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-bold text-[#d96f3c]">500</p>
      <h1 className="mt-4 text-2xl font-semibold text-white">Something Went Wrong</h1>
      <p className="mt-2 max-w-md text-sm text-white/70">
        An unexpected error occurred. Please try again.
      </p>
      <button
        type="button"
        onClick={() => reset()}
        className="mt-6 rounded-full bg-[#d96f3c] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#c75b2a]"
      >
        Try Again
      </button>
    </div>
  );
}