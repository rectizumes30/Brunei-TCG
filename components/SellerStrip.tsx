'use client';
import { getSellerBadges } from '@/lib/sellerBadges';

import { useState } from 'react';
import { Store, Star } from 'lucide-react';
import { CardItem } from './CardModals';
import { SellerReview } from './SellerReviewModal';

interface SellerSummary {
  id: string;
  name: string;
  availableCount: number;
  soldCount: number;
  hasWhatsapp: boolean;
  handover: string;
}

export function SellerStrip({
  cards,
  reviews, soldCountsBySeller = {},
  selectedSellerId,
  onSelectSeller,
  onOpenReviews,
}: {
  cards: CardItem[];
  reviews: SellerReview[];
  soldCountsBySeller?: Record<string, number>;
  selectedSellerId: string | null;
  onSelectSeller: (seller: { id: string; name: string } | null) => void;
  onOpenReviews: (seller: { id: string; name: string }) => void;
}) {
  const sellerMap = cards.reduce<Record<string, SellerSummary>>((acc, card) => {
    const id = card.seller_id;
    const name = card.profiles?.username || 'Seller';
    if (!acc[id]) {
      acc[id] = {
        id,
        name,
        availableCount: 0, soldCount: 0, hasWhatsapp: Boolean(card.profiles?.whatsapp_number),
        handover: card.profiles?.meetup_area || 'Cube Drop-off',
      };
    }
    if (card.status !== 'Sold') {
      if ((card.status as string) === 'Sold') acc[id].soldCount += 1; else acc[id].availableCount += 1;
    }
    return acc;
  }, {});

  const sellers = Object.values(sellerMap).sort((a, b) => b.availableCount - a.availableCount);
  const [showAllShops, setShowAllShops] = useState(false);
  if (sellers.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
          <Store className="w-3.5 h-3.5 text-emerald-400" />
          Active Brunei Shops ({sellers.length})
        </span>
        {selectedSellerId && (
          <button
            type="button"
            onClick={() => onSelectSeller(null)}
            className="text-xs text-emerald-400 hover:underline"
          >
            Show All Shops
          </button>
        )}
        {!selectedSellerId && sellers.length > 4 && (
          <button type="button" onClick={() => setShowAllShops(!showAllShops)} className="text-xs font-semibold text-emerald-400 hover:underline">
            {showAllShops ? 'Show Top 4' : `Show all ${sellers.length}`}
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {(selectedSellerId || showAllShops ? sellers : sellers.slice(0, 4)).map((seller) => {
          const thumbs = cards.filter((c) => c.seller_id === seller.id && c.status !== 'Sold' && c.front_img_url).slice(0, 3);
          const isSelected = selectedSellerId === seller.id;
          const sReviews = reviews.filter((r) => r.seller_id === seller.id);
          const avg =
            sReviews.length > 0
              ? (sReviews.reduce((s, r) => s + r.rating, 0) / sReviews.length).toFixed(1)
              : null;

          return (
            <div
              key={seller.id}
              onClick={() =>
                onSelectSeller(isSelected ? null : { id: seller.id, name: seller.name })
              }
              className={`cursor-pointer text-left p-3 rounded-2xl border transition flex flex-col justify-between ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-500'
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white font-extrabold text-xs shrink-0">
                {seller.name.slice(0, 2).toUpperCase()}
              </div>
              <p className="text-xs sm:text-sm font-bold text-white leading-snug break-words">{seller.name}</p>
            </div>
            <div className="flex items-center flex-wrap gap-1.5 mt-2">
                <span className="font-bold text-xs sm:text-sm text-white truncate">
                  {seller.name}{(() => { const sRevs = reviews.filter((r: any) => r.seller_id === seller.id); const avg = sRevs.length ? sRevs.reduce((a: number, b: any) => a + Number(b.rating || 0), 0) / sRevs.length : null; const badges = getSellerBadges({ soldCount: soldCountsBySeller[seller.id] ?? seller.soldCount ?? 0, avgRating: avg, reviewCount: sRevs.length, hasWhatsapp: seller.hasWhatsapp, totalListings: (seller.availableCount || 0) + (seller.soldCount || 0) }); return badges.map((b) => <span key={b.label} className={`ml-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full border ${b.color}`}>{b.label}</span>); })()}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-950 text-emerald-400 border border-zinc-800 shrink-0">
                  {seller.availableCount} active
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 mt-1">
                
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenReviews({ id: seller.id, name: seller.name });
                  }}
                  className="inline-flex items-center gap-0.5 text-[11px] text-amber-400 hover:underline shrink-0"
                >
                  <Star className="w-3 h-3 fill-amber-400" />
                  {avg ? `${avg} (${sReviews.length})` : 'Rate'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
