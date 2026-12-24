import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <p className="text-7xl font-bold text-[#d96f3c]">404</p>
      <h1 className="mt-4 text-2xl font-semibold text-white">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-white/70">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-[#d96f3c] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#c75b2a]"
      >
        Back to Home
      </Link>
    </div>
  );
}