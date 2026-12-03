import { CustomerAuth } from "@/components/customer/CustomerAuth";

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{
    email?: string | string[];
    verified?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const initialEmail =
    typeof params.email === "string" ? params.email.slice(0, 254) : "";
  const verified = params.verified === "1";

  return (
    <CustomerAuth
      mode="login"
      initialEmail={initialEmail}
      verified={verified}
    />
  );
}
