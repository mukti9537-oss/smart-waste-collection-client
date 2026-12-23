"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const API = process.env.NEXT_PUBLIC_API_URL;

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [message, setMessage] = useState(
    sessionId ? "Verifying your payment..." : "Payment session not found.",
  );

  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    authClient
      .token()
      .then(({ data }) =>
        fetch(`${API}/payments/verify/${sessionId}`, {
          headers: { Authorization: `Bearer ${data?.token ?? ""}` },
        }).then((r) => r.json()),
      )
      .then((json) => {
        if (cancelled) return;
        setMessage(
          json.data?.status === "PAID"
            ? "Payment successful. Thank you!"
            : "Payment could not be verified. Please check your payments page.",
        );
      })
      .catch(() => {
        if (!cancelled) setMessage("Payment verification failed. Please check your payments page.");
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId]);

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center space-y-6 px-6 pb-16 pt-32 text-center text-white">
      <h1 className="text-2xl font-semibold">Payment Result</h1>
      <p className="text-sm text-white/70">{message}</p>
      <Link href="/dashboard/payments" className="inline-block rounded-[14px] bg-[#c86a42] px-6 py-3 text-sm font-medium">
        View Payments
      </Link>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<p className="px-6 pb-16 pt-32 text-center text-sm text-white/60">Loading...</p>}>
      <PaymentSuccessContent />
    </Suspense>
  );
}