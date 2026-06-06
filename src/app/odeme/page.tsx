import { getSettings } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutView } from "@/components/checkout-view";

export const metadata = { title: "Ödeme" };

export default async function CheckoutPage() {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const addresses = session
    ? await prisma.address.findMany({ where: { userId: session.id }, orderBy: { createdAt: "desc" } })
    : [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-extrabold mb-6">Ödeme</h1>
      <CheckoutView
        shippingFee={settings.shippingFee}
        freeThreshold={settings.freeShippingThreshold}
        loggedIn={!!session}
        addresses={addresses.map((a) => ({
          id: a.id,
          title: a.title,
          fullName: a.fullName,
          phone: a.phone,
          city: a.city,
          district: a.district,
          line: a.line,
        }))}
      />
    </div>
  );
}
