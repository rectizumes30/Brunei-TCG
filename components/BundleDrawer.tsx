'use client';

import { X, MessageCircle, Trash2, ShoppingBag } from 'lucide-react';
import { CardItem } from './CardModals';

export function BundleDrawer({
  items,
  onRemove,
  onClear,
  onClose,
}: {
  items: CardItem[];
  onRemove: (id: string) => void;
  onClear: () => void;
  onClose: () => void;
}) {
  const groupedBySeller = items.reduce<Record<string, CardItem[]>>((acc, card) => {
    const key = card.seller_id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(card);
    return acc;
  }, {});

  const buildBundleWhatsAppUrl = (sellerCards: CardItem[]) => {
    const seller = sellerCards[0].profiles;
    const phone = seller?.whatsapp_number?.replace(/\D/g, '') || '';
    const total = sellerCards.reduce((sum, c) => sum + Number(c.price_bnd), 0);
    const listText = sellerCards
      .map((c, idx) => `${idx + 1}. ${c.title} (${c.team_name}) - BND $${Number(c.price_bnd).toFixed(2)}`)
      .join('\n');

    const text = encodeURIComponent(
      `Hi ${seller?.username}! I'd like to buy this ${sellerCards.length}-card bundle from Brunei Football TCG:\n\n` +
        `${listText}\n\n` +
        `• Total: BND $${total.toFixed(2)}\n` +
        `• Payment / Meetup: ${seller?.preferred_bank} (${seller?.meetup_area || 'Brunei'})\n` +
        `Are these still available?`
    );
    return 'https://wa.me/' + phone + '?text=' + text;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-t-2xl sm:rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Bundle Inquiry ({items.length})</h3>
          </div>
          <div className="flex items-center gap-3">
            {items.length > 0 && (
              <button onClick={onClear} className="text-xs text-zinc-400 hover:text-red-400">
                Clear All
              </button>
            )}
            <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="text-sm text-zinc-400 text-center py-8">
              Tap <strong>+ Bundle</strong> on any cards to group them into one WhatsApp message!
            </p>
          ) : (
            Object.values(groupedBySeller).map((sellerCards) => {
              const seller = sellerCards[0].profiles;
              const subtotal = sellerCards.reduce((sum, c) => sum + Number(c.price_bnd), 0);

              return (
                <div
                  key={sellerCards[0].seller_id}
                  className="bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                    <span className="font-semibold text-sm text-emerald-400">
                      Seller: {seller?.username}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {sellerCards.length} card{sellerCards.length > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {sellerCards.map((c) => (
                      <div key={c.id} className="flex items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <img
                            src={c.front_img_url}
                            alt={c.title}
                            className="w-9 h-12 object-cover rounded bg-zinc-900 shrink-0"
                          />
                          <div className="truncate">
                            <p className="font-medium text-zinc-200 truncate">{c.title}</p>
                            <p className="text-emerald-400 font-semibold">
                              BND ${Number(c.price_bnd).toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <button
                          onClick={() => onRemove(c.id)}
                          className="p-1.5 text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-zinc-800 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">Bundle Total</p>
                      <p className="text-base font-bold text-emerald-400">
                        BND ${subtotal.toFixed(2)}
                      </p>
                    </div>
                    <a
                      href={buildBundleWhatsAppUrl(sellerCards)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs px-3.5 py-2.5 rounded-lg transition"
                    >
                      <MessageCircle className="w-4 h-4" />
                      Send Bundle on WhatsApp
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
