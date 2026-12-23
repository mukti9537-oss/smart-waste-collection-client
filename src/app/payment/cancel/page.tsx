import Link from "next/link";

export default function PaymentCancelPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6 p-10 text-center text-white">
      <h1 className="text-2xl font-semibold">Payment Cancelled</h1>
      <p className="text-sm text-white/70">
        Your payment was cancelled. You can try again from your request details page.
      </p>
      <Link href="/dashboard/requests" className="inline-block rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium">
        Back to My Requests
      </Link>
    </div>
  );
}