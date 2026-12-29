'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { X, Star, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export interface SellerReview {
  id: string;
  seller_id: string;
  reviewer_name: string;
  rating: number;
  verified_purchase: boolean;
  comment: string | null;
  created_at: string;
}

export function SellerReviewModal({
  sellerId,
  sellerName,
  reviews,
  onClose,
  onReviewAdded,
}: {
  sellerId: string;
  sellerName: string;
  reviews: SellerReview[];
  onClose: () => void;
  onReviewAdded: () => void;
}) {
  const [reviewerName, setReviewerName] = useState('');
  const [rating, setRating] = useState(5);
  const [verifiedPurchase, setVerifiedPurchase] = useState(true);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ id: string; email?: string; name: string } | null>(null);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      const u = data?.user;
      if (u) {
        const display = (u.user_metadata?.shop_name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'Collector').trim();
        setCurrentUser({ id: u.id, email: u.email, name: display });
        setReviewerName(display);
      }
      setAuthChecked(true);
    });
  }, []);

  const sellerReviews = reviews.filter((r) => r.seller_id === sellerId);
  const avgRating =
    sellerReviews.length > 0
      ? (sellerReviews.reduce((sum, r) => sum + r.rating, 0) / sellerReviews.length).toFixed(1)
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || currentUser.id === sellerId || !reviewerName.trim()) return;
    const existingReview = sellerReviews.find((r) => r.reviewer_name.toLowerCase() === reviewerName.trim().toLowerCase());
    setSubmitting(true);

    const { error } = existingReview ? await supabase.from('seller_reviews').update({ rating, verified_purchase: verifiedPurchase, comment: comment.trim() || null }).eq('id', existingReview.id) : await supabase.from('seller_reviews').insert({
      seller_id: sellerId,
      reviewer_name: reviewerName.trim(),
      rating,
      verified_purchase: verifiedPurchase,
      comment: comment.trim() || null,
    });

    setSubmitting(false);
    if (!error) {
      setReviewerName('');
      setComment('');
      onReviewAdded();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div>
            <h3 className="text-base font-bold text-white">{sellerName} — Seller Reviews</h3>
            <p className="text-xs text-zinc-400">
              {avgRating
                ? `★ ${avgRating} / 5.0 (${sellerReviews.length} review${sellerReviews.length > 1 ? 's' : ''})`
                : 'No reviews yet — be the first buyer to rate!'}
            </p>
          </div>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          <form
            onSubmit={handleSubmit}
            className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-3"
          >
            <p className="text-xs font-semibold text-emerald-400">{sellerReviews.some((r) => r.reviewer_name.toLowerCase() === currentUser?.name.toLowerCase()) ? 'Update Your Existing Review' : 'Rate Your Experience'}</p>

            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 transition hover:scale-110"
                >
                  <Star
                    className={`w-6 h-6 ${
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-600'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs text-zinc-400 ml-1">{rating} / 5</span>
            </div>

            <input
              type="text"
              required
              placeholder="Your Name / IG Handle *"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm"
            />

            <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedPurchase}
                onChange={(e) => setVerifiedPurchase(e.target.checked)}
                className="accent-emerald-500 rounded"
              />
              <span>I bought / traded a card from {sellerName}</span>
            </label>

            <input
              type="text"
              placeholder="Short feedback (e.g. Fast cube drop-off, mint condition)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm"
            />

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-2 rounded-lg text-xs sm:text-sm transition disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : 'Submit Seller Rating'}
            </button>
          <p className="text-[11px] text-zinc-500">Rate communication, card condition & meetup/postage reliability — not listing prices.</p></form>

          <div className="space-y-2.5">
            {sellerReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-zinc-950/70 border border-zinc-800/80 rounded-xl p-3 space-y-1"
              >
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-zinc-200">
                    <span>{rev.reviewer_name}</span>
                    {rev.verified_purchase && (
                      <span className="inline-flex items-center gap-0.5 text-[11px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Verified Buyer
                      </span>
                    )}
                  </div>
                  <span className="text-amber-400 font-bold">
                    {'★'.repeat(rev.rating)}
                  </span>
                </div>
                {rev.comment && <p className="text-xs text-zinc-400">{rev.comment}</p>}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
