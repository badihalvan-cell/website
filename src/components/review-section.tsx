"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { StarRating } from "./ui/star-rating";
import { Button } from "./ui/button";
import { useToast } from "./toaster";
import { formatDate } from "@/lib/utils";

type Review = {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export function ReviewSection({
  productId,
  reviews,
  loggedIn,
}: {
  productId: string;
  reviews: Review[];
  loggedIn: boolean;
}) {
  const push = useToast((s) => s.push);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (comment.trim().length < 3) {
      push("Lütfen en az 3 karakterlik bir yorum yaz", "error");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId, rating, comment, authorName: authorName || undefined }),
    });
    const data = await res.json();
    setLoading(false);
    if (res.ok) {
      push(data.message ?? "Yorumun alındı!");
      setComment("");
      setAuthorName("");
      setRating(5);
      setSubmitted(true);
    } else {
      push(data.error ?? "Bir hata oluştu", "error");
    }
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {/* List */}
      <div className="lg:col-span-2">
        <h3 className="text-xl font-bold mb-4">
          Değerlendirmeler <span className="text-muted font-normal">({reviews.length})</span>
        </h3>
        {reviews.length === 0 ? (
          <div className="glass rounded-2xl p-8 text-center text-muted">
            Henüz yorum yok. İlk yorumu sen yap!
          </div>
        ) : (
          <div className="space-y-3">
            {reviews.map((r) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-2xl p-4"
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="grid place-items-center size-9 rounded-full gradient-primary text-white text-sm font-bold">
                      {r.authorName.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{r.authorName}</p>
                      <p className="text-xs text-muted">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <StarRating value={r.rating} size={14} />
                </div>
                <p className="text-sm text-foreground/90">{r.comment}</p>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Form */}
      <div>
        <div className="glass rounded-2xl p-5 sticky top-24">
          <h4 className="font-bold mb-3">Yorum Yap</h4>
          {submitted ? (
            <p className="text-sm text-success">
              Teşekkürler! Yorumun onaylandıktan sonra yayınlanacak.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <div>
                <label className="text-sm text-muted block mb-1.5">Puanın</label>
                <StarRating value={rating} size={26} onChange={setRating} />
              </div>
              {!loggedIn && (
                <input
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Adın (opsiyonel)"
                  className="w-full h-11 px-3 rounded-xl glass text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              )}
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ürün hakkındaki düşüncelerin..."
                rows={4}
                className="w-full px-3 py-2.5 rounded-xl glass text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="submit" loading={loading} className="w-full">
                Gönder
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
