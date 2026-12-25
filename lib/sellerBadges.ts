export interface SellerBadge {
  label: string;
  color: string;
}

export function getSellerBadges(params: {
  soldCount: number;
  avgRating?: number | null;
  reviewCount?: number;
  hasWhatsapp?: boolean;
  totalListings?: number;
}): SellerBadge[] {
  const badges: SellerBadge[] = [];
  if (params.soldCount >= 5) {
    badges.push({ label: 'Top Seller', color: 'bg-amber-500/15 text-amber-300 border-amber-500/40' });
  }
  if ((params.reviewCount ?? 0) >= 2 && (params.avgRating ?? 0) >= 4.7) {
    badges.push({ label: 'Top Rated', color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40' });
  }
  if (params.hasWhatsapp && (params.totalListings ?? 0) >= 1) {
    badges.push({ label: 'Verified Shop', color: 'bg-sky-500/15 text-sky-300 border-sky-500/40' });
  }
  return badges;
}
