'use client';

import { Store } from 'lucide-react';
import { CardItem } from './CardModals';

interface SellerSummary {
  id: string;
  name: string;
  availableCount: number;
  handover: string;
}

export function SellerStrip({
  cards,
  selectedSellerId,
  onSelectSeller,
}: {
  cards: CardItem[];
  selectedSellerId: string | null;
  onSelectSeller: (seller: { id: string; name: string } | null) => void;
}) {
  const sellerMap = cards.reduce<Record<string, SellerSummary>>((acc, card) => {
    const id = card.seller_id;
    const name = card.profiles?.username || 'Seller';
    if (!acc[id]) {
      acc[id] = {
        id,
        name,
        availableCount: 0,
        handover: card.profiles?.meetup_area || 'Cube Drop-off',
      };
    }
    if (card.status !== 'Sold') {
      acc[id].availableCount += 1;
    }
    return acc;
  }, {});

  const sellers = Object.values(sellerMap).sort((a, b) => b.availableCount - a.availableCount);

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
      </div>

      <div className="flex gap-2.5 overflow-x-auto pb-1">
        {sellers.map((seller) => {
          const isSelected = selectedSellerId === seller.id;
          return (
            <button
              key={seller.id}
              type="button"
              onClick={() =>
                onSelectSeller(isSelected ? null : { id: seller.id, name: seller.name })
              }
              className={`shrink-0 text-left px-3.5 py-2.5 rounded-xl border transition max-w-[230px] ${
                isSelected
                  ? 'bg-emerald-500/15 border-emerald-500'
                  : 'bg-zinc-900 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-xs sm:text-sm text-white truncate">
                  {seller.name}
                </span>
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-zinc-950 text-emerald-400 border border-zinc-800 shrink-0">
                  {seller.availableCount} active
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 truncate mt-1">{seller.handover}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
