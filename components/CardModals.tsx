'use client';

import { useState } from 'react';
import { X, MessageCircle, FlipHorizontal, MapPin, ShoppingBag, Check, Share2 } from 'lucide-react';
import { CARD_RARITIES, CARD_CONDITIONS } from '@/data/footballData';

export interface CardItem {
  id: string;
  seller_id: string;
  title: string;
  player_name: string;
  brand: string;
  set_name: string | null;
  category: string;
  league_or_confed: string;
  team_name: string;
  rarity: string;
  condition: string;
  price_bnd: number;
  front_img_url: string;
  back_img_url: string | null;
  status: 'Available' | 'Reserved' | 'Sold';
  profiles: {
    username: string;
    whatsapp_number: string;
    preferred_bank: string;
    meetup_area?: string | null;
    instagram?: string | null;
  };
}

export function DetailModal({
  card,
  onClose,
  whatsappUrl,
  onFilterSeller,
  inBundle,
  onToggleBundle,
}: {
  card: CardItem;
  onClose: () => void;
  whatsappUrl: string;
  onFilterSeller: (sellerId: string, sellerName: string) => void;
  inBundle: boolean;
  onToggleBundle: (card: CardItem) => void;
}) {
  const [showBack, setShowBack] = useState(false);
  const [copied, setCopied] = useState(false);
  const handleShare = async () => {
    const shareUrl = window.location.origin + "/?card=" + card.id;
    const caption = [card.title + " (" + card.brand + " - " + card.team_name + ")", "Price: BND $" + Number(card.price_bnd).toFixed(2), "Seller: " + (card.profiles?.username || ""), "View & Buy: " + shareUrl].join(String.fromCharCode(10));
    if (navigator.share) {
      try {
        const res = await fetch(activeImage);
        const blob = await res.blob();
        const file = new File([blob], "football-card.jpg", { type: blob.type || "image/jpeg" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: card.title + " — Brunei Football TCG", text: caption });
          return;
        }
      } catch {}
      try {
        await navigator.share({ title: card.title + " — Brunei Football TCG", text: caption, url: shareUrl });
        return;
      } catch {}
    }
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-3.5 border-b border-zinc-800">
          <span className="text-xs font-semibold text-emerald-400">
            {card.brand} • {card.team_name}
          </span>
          <div className="flex items-center gap-2">
            <button type="button" onClick={handleShare} className="flex items-center gap-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 text-xs font-medium px-2.5 py-1 rounded-lg text-zinc-200 transition">
              {copied ? <><Check className="w-3.5 h-3.5 text-emerald-400" /><span className="text-emerald-400">Copied!</span></> : <><Share2 className="w-3.5 h-3.5 text-emerald-400" /><span>Share</span></>}
            </button>
            <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-4 space-y-4">
          <div className="relative aspect-[3/4] max-h-80 mx-auto bg-zinc-950 rounded-xl overflow-hidden">
            <img src={activeImage} alt={card.title} className="w-full h-full object-contain" />
            {card.back_img_url && (
              <button
                type="button"
                onClick={() => setShowBack(!showBack)}
                className="absolute bottom-3 right-3 flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-700 text-xs font-medium px-3 py-1.5 rounded-full hover:border-emerald-500"
              >
                <FlipHorizontal className="w-3.5 h-3.5 text-emerald-400" />
                {showBack ? 'View Front' : 'View Back'}
              </button>
            )}
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-bold">{card.title}</h2>
            <p className="text-sm text-zinc-400">
              Player: <span className="text-zinc-200">{card.player_name}</span>
              {card.set_name ? ` • ${card.set_name}` : ''}
            </p>
            <p className="text-sm text-zinc-400">
              {card.league_or_confed} • {card.rarity} • {card.condition}
            </p>
            <p className="text-2xl font-bold text-emerald-400 pt-1">
              BND ${Number(card.price_bnd).toFixed(2)}
            </p>
          </div>

          <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-zinc-400">Seller Shop</p>
                <button
                  type="button"
                  onClick={() => {
                    onFilterSeller(card.seller_id, card.profiles?.username || 'Seller');
                    onClose();
                  }}
                  className="font-semibold text-emerald-400 hover:underline text-sm"
                >
                  {card.profiles?.username} (View Shop)
                </button>
              </div>
              <div className="text-right">
                <p className="text-zinc-400">Payment</p>
                <p className="text-zinc-200 font-medium">{card.profiles?.preferred_bank}</p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-800/80 pt-2 text-zinc-300">
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                {card.profiles?.meetup_area || 'Gadong / Kiulap'}
              </span>
              {card.profiles?.instagram && (
                <span className="text-zinc-400">IG: @{card.profiles.instagram}</span>
              )}
            </div>
          </div>

          {card.status !== 'Sold' && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onToggleBundle(card)}
                className={`flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                  inBundle
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                    : 'bg-zinc-950 border-zinc-700 text-zinc-200 hover:border-emerald-500'
                }`}
              >
                {inBundle ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                {inBundle ? 'Added to Bundle' : '+ Add to Bundle'}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-3 rounded-xl text-xs sm:text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-zinc-950 transition"
              >
                <MessageCircle className="w-4 h-4" />
                Buy Now
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EditModal({
  card,
  onClose,
  onSave,
}: {
  card: CardItem;
  onClose: () => void;
  onSave: (id: string, updates: Partial<CardItem>) => Promise<void>;
}) {
  const [title, setTitle] = useState(card.title);
  const [priceBnd, setPriceBnd] = useState(String(card.price_bnd));
  const [rarity, setRarity] = useState(card.rarity);
  const [condition, setCondition] = useState(card.condition);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave(card.id, {
      title: title.trim(),
      price_bnd: parseFloat(priceBnd),
      rarity,
      condition,
    });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Edit Card Listing</h3>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <span className="block text-xs text-zinc-400 mb-1">Card Title</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <span className="block text-xs text-zinc-400 mb-1">Price (BND $)</span>
            <input
              type="number"
              step="0.50"
              min="0"
              required
              value={priceBnd}
              onChange={(e) => setPriceBnd(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="block text-xs text-zinc-400 mb-1">Rarity</span>
              <select
                value={rarity}
                onChange={(e) => setRarity(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              >
                {CARD_RARITIES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <span className="block text-xs text-zinc-400 mb-1">Condition</span>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              >
                {CARD_CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-50 mt-2"
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
