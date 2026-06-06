import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { Sparkles, ExternalLink } from "lucide-react";

export const metadata = { title: "Admin Panel" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/giris");
  if (session.role !== "ADMIN") redirect("/");

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="lg:w-60 shrink-0">
          <div className="glass rounded-2xl p-3 lg:sticky lg:top-24">
            <div className="px-3 py-3 flex items-center gap-2 mb-2">
              <span className="grid place-items-center size-8 rounded-lg gradient-primary text-white">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-extrabold leading-none">Admin Panel</p>
                <p className="text-[11px] text-muted mt-0.5">{session.name}</p>
              </div>
            </div>
            <AdminSidebar />
            <Link
              href="/"
              className="mt-2 flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted hover:bg-foreground/5 transition-colors"
            >
              <ExternalLink className="size-4" /> Siteyi Görüntüle
            </Link>
          </div>
        </aside>
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}
