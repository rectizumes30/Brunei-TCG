'<div className="mt-2 flex items-center gap-2"><span className="text-xs text-zinc-400">Copies Available:</span><input type="number" min="0" max="99" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-20 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-sm text-white" /></div>use client';
import { getSellerBadges } from '@/lib/sellerBadges';
import { CardScannerModal } from '@/components/CardScannerModal';
import { supabase } from '@/lib/supabase';
import { compressCardImage } from '@/lib/compressImage';
import { CARD_BRANDS, CLUB_LEAGUES, INTERNATIONAL_CONFEDS } from '@/data/footballData';


import { useState } from 'react';
import { X, MessageCircle, FlipHorizontal, MapPin, ShoppingBag, Check, Share2 } from 'lucide-react';
import { CARD_RARITIES, CARD_CONDITIONS } from '@/data/footballData';

export interface CardItem { is_pinned?: boolean; 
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
  quantity?: number;
  sold_count?: number;
  serial_number?: string | null;
  grading_company?: string | null;
  grade_value?: string | null;
  cert_number?: string | null;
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
  inBundle, sellerSoldCount = 0,
  onToggleBundle,
}: {
  card: CardItem;
  onClose: () => void;
  whatsappUrl: string;
  onFilterSeller: (sellerId: string, sellerName: string) => void;
  inBundle: boolean;
  sellerSoldCount?: number;
  onToggleBundle: (card: CardItem) => void;
}) {
  const [showBack, setShowBack] = useState(false);
  const [showOffer, setShowOffer] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [copied, setCopied] = useState(false);
  const handleShare = async () => {
    const shareUrl = window.location.origin + "/?card=" + card.id;
    const caption = [card.title + " (" + card.brand + " - " + card.team_name + ")", "Price: BND $" + Number(card.price_bnd).toFixed(2), "Seller: " + (card.profiles?.username || ""), "View & Buy: " + shareUrl].join(String.fromCharCode(10));
    if (navigator.share) { try { const r = await fetch(activeImage); const b = await r.blob(); const f = new File([b], "card.jpg", { type: b.type || "image/jpeg" }); if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: card.title, text: caption }); return; } } catch {} 
      try { await navigator.share({ title: card.title + " — Brunei Football TCG", text: caption, url: shareUrl }); return; } catch {}
    }
    await navigator.clipboard.writeText(caption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };
  const activeImage = showBack && card.back_img_url ? card.back_img_url : card.front_img_url;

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
              {getSellerBadges({ soldCount: sellerSoldCount, hasWhatsapp: Boolean(card.profiles?.whatsapp_number), totalListings: 1 }).map((b) => <span key={b.label} className={`ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${b.color}`}>{b.label}</span>)}{card.profiles?.instagram && (
                <span className="text-zinc-400">IG: @{card.profiles.instagram}</span>
              )}
            </div>
          </div>

          {card.status !== 'Sold' && (<>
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
            <div className="mt-2.5">
              {!showOffer ? (
                <button type="button" onClick={() => setShowOffer(true)} className="w-full py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-zinc-950 hover:bg-zinc-800 border border-zinc-700 hover:border-emerald-500/50 text-zinc-200 transition">
                  Make a Custom Offer (BND)
                </button>
              ) : (
                <div className="rounded-xl bg-zinc-950 border border-zinc-800 p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400">Your Offer (BND)</span>
                    <button type="button" onClick={() => setShowOffer(false)} className="text-[11px] text-zinc-500 hover:text-zinc-300">Cancel</button>
                  </div>
                  <div className="flex gap-2">
                    <input type="number" min="1" step="any" value={offerAmount} onChange={(e) => setOfferAmount(e.target.value)} placeholder="Enter BND amount" className="flex-1 min-w-0 bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500" />
                    <a href={Number(offerAmount) > 0 ? `${whatsappUrl.split('?')[0]}?text=${encodeURIComponent(`Hi ${card.profiles?.username || 'there'}! I would like to make an offer of BND ${Number(offerAmount).toFixed(2)} for your ${card.player_name} (${card.brand} - ${card.team_name}) listed at BND ${Number(card.price_bnd).toFixed(2)} on Brunei Football TCG. Let me know if that works!`)}` : '#'} target={Number(offerAmount) > 0 ? '_blank' : undefined} rel="noopener noreferrer" onClick={(e) => { if (!(Number(offerAmount) > 0)) e.preventDefault(); }} className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center justify-center transition ${Number(offerAmount) > 0 ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950' : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'}`}>
                      Send Offer
                    </a>
                  </div>
                </div>
              )}
            </div></>
          )}
        </div>
      </div>
    </div>
  );
}

export function EditModal({ card, onClose, onSave }: { card: any; onClose: () => void; onSave: (id: string, updates: any) => Promise<void> }) { const isPresetBrand = CARD_BRANDS.includes(card.brand); const [title, setTitle] = useState(card.title || ''); const [serialNumber, setSerialNumber] = useState(card.serial_number || ''); const [gradingCompany, setGradingCompany] = useState(card.grading_company || ''); const [gradeValue, setGradeValue] = useState(card.grade_value || ''); const [certNumber, setCertNumber] = useState(card.cert_number || ''); const [quantity, setQuantity] = useState(String(card.quantity ?? 1)); const [playerName, setPlayerName] = useState(card.player_name || ''); const [brand, setBrand] = useState(isPresetBrand ? card.brand : 'Other'); const [customBrand, setCustomBrand] = useState(isPresetBrand ? '' : (card.brand || '')); const [setName, setSetName] = useState(card.set_name || ''); const [category, setCategory] = useState<'Club' | 'International'>(card.category || 'Club'); const [leagueOrConfed, setLeagueOrConfed] = useState(card.league_or_confed || Object.keys(CLUB_LEAGUES)[0]); const [teamName, setTeamName] = useState(card.team_name || ''); const [rarity, setRarity] = useState(card.rarity || CARD_RARITIES[0]); const [condition, setCondition] = useState(card.condition || CARD_CONDITIONS[0]); const [priceBnd, setPriceBnd] = useState(String(card.price_bnd ?? '')); const [status, setStatus] = useState(card.status || 'Available'); const [frontFile, setFrontFile] = useState<File | null>(null); const [backFile, setBackFile] = useState<File | null>(null); const [saving, setSaving] = useState(false); const [scanSide, setScanSide] = useState<'front' | 'back' | null>(null); const leagues = category === 'Club' ? Object.keys(CLUB_LEAGUES) : Object.keys(INTERNATIONAL_CONFEDS); const teams = category === 'Club' ? (CLUB_LEAGUES[leagueOrConfed] || []) : (INTERNATIONAL_CONFEDS[leagueOrConfed] || []); const uploadPhoto = async (file: File, side: string) => { const compressed = await compressCardImage(file); const ext = compressed.name.split('.').pop() || 'jpg'; const path = `${card.seller_id}/${Date.now()}-edit-${side}.${ext}`; const { error } = await supabase.storage.from('card-images').upload(path, compressed); if (error) throw error; return supabase.storage.from('card-images').getPublicUrl(path).data.publicUrl; }; const handleSubmit = async (e: React.FormEvent) => { e.preventDefault(); setSaving(true); try { const front_img_url = frontFile ? await uploadPhoto(frontFile, 'front') : card.front_img_url; const back_img_url = backFile ? await uploadPhoto(backFile, 'back') : card.back_img_url; const finalBrand = brand === 'Other' && customBrand.trim() ? customBrand.trim() : brand; await onSave(card.id, { title: title.trim(), player_name: playerName.trim() || title.trim(), brand: finalBrand, set_name: setName.trim() || null, category, league_or_confed: leagueOrConfed, team_name: teamName, rarity, condition, price_bnd: parseFloat(priceBnd), serial_number: serialNumber.trim() || null, grading_company: gradingCompany.trim() || null, grade_value: gradeValue.trim() || null, cert_number: certNumber.trim() || null, quantity: Math.max(0, Number(quantity || 1)), status, front_img_url, back_img_url }); onClose(); } finally { setSaving(false); } }; return (<div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"><form onSubmit={handleSubmit} className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full p-5 space-y-3.5 my-auto max-h-[90vh] overflow-y-auto"><div className="flex items-center justify-between"><h2 className="text-lg font-bold text-white">Edit Listing (Full Details)</h2><button type="button" onClick={onClose} className="text-zinc-400 hover:text-white text-sm">Close</button></div><div className="grid grid-cols-2 gap-3"><label className="bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-2.5 text-center cursor-pointer"><span className="block text-[11px] font-semibold text-emerald-400">{frontFile ? "New Front Ready" : "Replace Front Photo"}</span><span className="block text-[10px] text-zinc-500 truncate mt-0.5">{frontFile ? frontFile.name : "Tap to pick photo"}</span><input type="file" accept="image/*" onChange={(e) => setFrontFile(e.target.files?.[0] || null)} className="hidden" /></label><label className="bg-zinc-950 border border-zinc-800 hover:border-emerald-500/50 rounded-xl p-2.5 text-center cursor-pointer"><span className="block text-[11px] font-semibold text-emerald-400">{backFile ? "New Back Ready" : (card.back_img_url ? "Replace Back Photo" : "+ Add Back Photo")}</span><span className="block text-[10px] text-zinc-500 truncate mt-0.5">{backFile ? backFile.name : "Tap to pick photo"}</span><input type="file" accept="image/*" onChange={(e) => setBackFile(e.target.files?.[0] || null)} className="hidden" /></label></div><div className="grid grid-cols-2 gap-2.5"><div className="col-span-2"><label className="block text-[11px] text-zinc-400 mb-1">Card Title *</label><input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm" /></div><div><label className="block text-[11px] text-zinc-400 mb-1">Player Name</label><input type="text" value={playerName} onChange={(e) => setPlayerName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm" /></div><div><label className="block text-[11px] text-zinc-400 mb-1">Price (BND $) *</label><input type="number" step="0.50" min="0" required value={priceBnd} onChange={(e) => setPriceBnd(e.target.value)} className="w-full bg-zinc-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-sm font-semibold text-emerald-400" /></div><div><label className="block text-[11px] text-zinc-400 mb-1">Brand</label><select value={brand} onChange={(e) => setBrand(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm">{CARD_BRANDS.map((b) => <option key={b} value={b}>{b}</option>)}</select>{brand === 'Other' && <input type="text" placeholder="Type brand (or leave as Other)" value={customBrand} onChange={(e) => setCustomBrand(e.target.value)} className="w-full mt-1.5 bg-zinc-950 border border-emerald-500/40 rounded-xl px-3 py-1.5 text-xs" />}</div><div><label className="block text-[11px] text-zinc-400 mb-1">Set Name</label><input type="text" placeholder="e.g. Chrome 24/25" value={setName} onChange={(e) => setSetName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm" /></div><div><label className="block text-[11px] text-zinc-400 mb-1">Category</label><select value={category} onChange={(e) => { const c = e.target.value as 'Club' | 'International'; setCategory(c); const l = (c === 'Club' ? Object.keys(CLUB_LEAGUES) : Object.keys(INTERNATIONAL_CONFEDS))[0]; setLeagueOrConfed(l); setTeamName((c === 'Club' ? CLUB_LEAGUES[l] : INTERNATIONAL_CONFEDS[l])?.[0] || ''); }} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm"><option value="Club">Club</option><option value="International">International</option></select></div><div><label className="block text-[11px] text-zinc-400 mb-1">League / Confed</label><select value={leagueOrConfed} onChange={(e) => { setLeagueOrConfed(e.target.value); setTeamName((category === 'Club' ? CLUB_LEAGUES[e.target.value] : INTERNATIONAL_CONFEDS[e.target.value])?.[0] || ''); }} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm">{leagues.map((l) => <option key={l} value={l}>{l}</option>)}</select></div><div className="col-span-2"><label className="block text-[11px] text-zinc-400 mb-1">Team</label><select value={teamName} onChange={(e) => setTeamName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm">{teams.map((t) => <option key={t} value={t}>{t}</option>)}</select></div><div><label className="block text-[11px] text-zinc-400 mb-1">Rarity</label><select value={rarity} onChange={(e) => setRarity(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm">{CARD_RARITIES.map((r) => <option key={r} value={r}>{r}</option>)}</select></div><div><label className="block text-[11px] text-zinc-400 mb-1">Condition</label><select value={condition} onChange={(e) => setCondition(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm">{CARD_CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}</select></div><div className="col-span-2"><label className="block text-[11px] text-zinc-400 mb-1">Listing Status</label><select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-sm"><option value="Available">Available</option><option value="Reserved">Reserved</option><option value="Sold">Sold</option></select></div></div><div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => setScanSide('front')} className="bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 font-semibold text-xs py-2 rounded-xl">Scan / Crop Front</button><button type="button" onClick={() => setScanSide('back')} className="bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 font-semibold text-xs py-2 rounded-xl">Scan / Crop Back</button></div><div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-2"><p className="text-xs font-semibold text-zinc-200">Numbered &amp; Graded Details (Optional)</p><input type="text" value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="Serial # (e.g. 07/25)" className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white" /><div className="grid grid-cols-3 gap-1.5"><select value={gradingCompany} onChange={(e) => setGradingCompany(e.target.value)} className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white"><option value="">Raw</option><option value="PSA">PSA</option><option value="BGS">BGS</option><option value="SGC">SGC</option><option value="CGC">CGC</option></select><input type="text" value={gradeValue} onChange={(e) => setGradeValue(e.target.value)} placeholder="Grade (10)" className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white" /><input type="text" value={certNumber} onChange={(e) => setCertNumber(e.target.value)} placeholder="Cert #" className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs text-white" /></div></div><div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 flex items-center justify-between"><div><p className="text-xs font-semibold text-zinc-200">Copies Available</p><p className="text-[11px] text-zinc-400">Increase anytime to restock sold cards</p></div><input type="number" min="0" max="99" value={quantity} onChange={(e) => setQuantity(e.target.value)} className="w-20 bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-sm text-white text-center font-bold" /></div><button type="submit" disabled={saving} className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3 rounded-xl text-sm transition disabled:opacity-50">{saving ? 'Saving Changes...' : 'Save All Changes'}</button>{scanSide && <CardScannerModal title={scanSide === 'front' ? 'Scan / Crop Front Photo' : 'Scan / Crop Back Photo'} initialFile={scanSide === 'front' ? frontFile : backFile} onConfirm={(f) => { if (scanSide === 'front') setFrontFile(f); else setBackFile(f); }} onClose={() => setScanSide(null)} />}</form></div>); }