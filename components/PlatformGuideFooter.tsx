'use client';
import { useState } from 'react';
import { ShieldAlert, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

export function PlatformGuideFooter() {
  const [openGuide, setOpenGuide] = useState(false);

  return (
    <footer className="mt-auto border-t border-zinc-800/80 bg-zinc-950/90 text-zinc-400">
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-4">
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-3.5">
          <button
            type="button"
            onClick={() => setOpenGuide((v) => !v)}
            className="w-full flex items-center justify-between text-left gap-2"
          >
            <span className="flex items-center gap-2 text-xs font-bold text-white">
              <HelpCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              How to Use Brunei Football TCG (Buyers &amp; Sellers)
            </span>
            {openGuide ? <ChevronUp className="w-4 h-4 text-zinc-400 shrink-0" /> : <ChevronDown className="w-4 h-4 text-zinc-400 shrink-0" />}
          </button>

          {openGuide && (
            <div className="mt-3 pt-3 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs leading-relaxed">
              <div className="space-y-1.5">
                <p className="font-bold text-emerald-400">For Buyers</p>
                <p>1. <strong className="text-zinc-200">Browse &amp; Filter:</strong> Search by player, club, league, rarity, or tap an Active Brunei Shop pill to filter a specific seller.</p>
                <p>2. <strong className="text-zinc-200">Build a Bundle:</strong> Tap any card to inspect photos and seller badges, or add multiple cards into your Bundle drawer.</p>
                <p>3. <strong className="text-zinc-200">Chat on WhatsApp:</strong> Tap <span className="text-emerald-400 font-semibold">Chat on WhatsApp</span> to message the seller directly and arrange a local meetup or cube drop-off.</p>
              </div>
              <div className="space-y-1.5">
                <p className="font-bold text-emerald-400">For Sellers</p>
                <p>1. <strong className="text-zinc-200">Set Up Your Shop:</strong> Sign in, open Shop Settings, and add your shop name, Brunei meetup area, and WhatsApp number.</p>
                <p>2. <strong className="text-zinc-200">Scan &amp; List:</strong> Tap <span className="text-emerald-400 font-semibold">+ Sell Card</span> or Bulk Upload to snap and frame cards cleanly into a 5:7 ratio.</p>
                <p>3. <strong className="text-zinc-200">Earn Trust Badges:</strong> Mark cards Reserved or Sold in your dashboard to keep stock fresh and unlock Verified Shop, Top Rated, and Top Seller badges.</p>
              </div>
            </div>
          )}
        </div>

        <div className="bg-amber-500/5 border border-amber-500/20 rounded-2xl p-3.5 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-zinc-400">
            <strong className="text-zinc-200">Marketplace Disclaimer:</strong> Brunei Football TCG (<span className="text-zinc-300">bnfootycards.vercel.app</span>) operates strictly as a community listing and discovery platform connecting local collectors. We do not hold inventory, process payments, or guarantee card authenticity. All purchases, trades, meetups, and bank transfers are arranged directly between buyers and sellers at their own discretion and responsibility. Please inspect cards carefully and verify seller details before completing any transaction.
          </p>
        </div>
      </div>
    </footer>
  );
}
