import { getSettings } from "@/lib/settings";
import { CartView } from "@/components/cart-view";

export const metadata = { title: "Sepetim" };

export default async function CartPage() {
  const settings = await getSettings();
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-10">
      <h1 className="text-3xl font-extrabold mb-6">Sepetim</h1>
      <CartView shippingFee={settings.shippingFee} freeThreshold={settings.freeShippingThreshold} />
    </div>
  );
}
