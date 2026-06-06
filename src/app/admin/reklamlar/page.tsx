import { prisma } from "@/lib/prisma";
import { PopupManager } from "@/components/admin/popup-manager";

export default async function AdminPopups() {
  const popups = await prisma.popupAd.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <PopupManager
      popups={popups.map((p) => ({
        id: p.id,
        title: p.title,
        text: p.text,
        linkUrl: p.linkUrl,
        linkLabel: p.linkLabel,
        isActive: p.isActive,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}
