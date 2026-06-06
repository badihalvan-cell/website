import { prisma } from "@/lib/prisma";
import { ReviewModerator } from "@/components/admin/review-moderator";

export default async function AdminReviews() {
  const reviews = await prisma.review.findMany({
    include: { product: { select: { name: true } } },
    orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }],
  });

  return (
    <ReviewModerator
      reviews={reviews.map((r) => ({
        id: r.id,
        authorName: r.authorName,
        rating: r.rating,
        comment: r.comment,
        isApproved: r.isApproved,
        createdAt: r.createdAt.toISOString(),
        productName: r.product.name,
      }))}
    />
  );
}
