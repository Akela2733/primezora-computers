"use client";

import Link from "next/link";

export default function DemoOrderConfirmation({ orderNumber }: { orderNumber: string }) {
  return (
    <main className="min-h-[65vh] bg-[#030505] px-4 py-20 text-center text-white/90">
      <p className="font-display text-[9px] uppercase tracking-[0.3em] text-orange-400">Primezora order</p>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase sm:text-5xl">
        {orderNumber ? "Order details saved" : "No order details found"}
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/50">
        {orderNumber
          ? "Your details are saved in this browser. The store has not received this order, and no payment has been processed."
          : "We couldn't find an order number. Please return to checkout and try again."}
      </p>
      {orderNumber && (
        <p className="mx-auto mt-8 inline-flex border border-orange-500/25 px-5 py-3 font-mono text-sm text-orange-300">
          {orderNumber}
        </p>
      )}
      <div className="mt-8 flex justify-center gap-3">
        {orderNumber && (
          <Link
            href={`/track-order?order=${encodeURIComponent(orderNumber)}`}
            className="border border-white/15 px-4 py-3 text-xs hover:border-orange-400/50"
          >
            View order details
          </Link>
        )}
        <Link href="/shop" className="bg-orange-500 px-4 py-3 text-xs font-bold text-black">Continue shopping</Link>
      </div>
    </main>
  );
}
