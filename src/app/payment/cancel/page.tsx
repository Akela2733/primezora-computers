import Link from "next/link";

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string | string[] }>;
}) {
  const params = await searchParams;
  const orderNumber = typeof params.order === "string" ? params.order.slice(0, 64) : "";

  return (
    <main className="min-h-[65vh] bg-[#030505] px-4 py-20 text-center text-white/90">
      <p className="font-display text-[9px] uppercase tracking-[0.2em] text-orange-400">Payment update</p>
      <h1 className="mt-4 font-display text-3xl font-bold uppercase">No payment was processed</h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/50">
        No payment has been processed for this order. Please contact our team if you need assistance.
      </p>
      {orderNumber && <p className="mt-5 text-xs text-white/60">Order reference: {orderNumber}</p>}
      <Link href="/shop" className="mt-8 inline-flex bg-orange-500 px-5 py-3 text-xs font-bold uppercase text-black">Back to shop</Link>
    </main>
  );
}
