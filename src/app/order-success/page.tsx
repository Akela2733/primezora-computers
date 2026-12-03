import DemoOrderConfirmation from "./DemoOrderConfirmation";

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string | string[] }>;
}) {
  const params = await searchParams;
  const orderNumber = typeof params.order === "string" ? params.order.slice(0, 64) : "";
  return <DemoOrderConfirmation orderNumber={orderNumber} />;
}
