import { prisma } from "@/lib/prisma";
import { getAllPhoneModels } from "@/lib/products";
import { DesignAutoPublisher } from "@/components/admin/design-auto-publisher";

export default async function AdminDesignUpload() {
  const [categories, phoneModels] = await Promise.all([
    prisma.category.findMany(),
    getAllPhoneModels(),
  ]);
  return (
    <DesignAutoPublisher
      categories={categories.map((c) => ({ id: c.id, name: c.name }))}
      phoneModels={phoneModels}
    />
  );
}
