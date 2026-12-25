'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2, Pin,
  Settings,
  LogOut,
  Share2,
  Check,
  Store,
  Layers,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CardItem, EditModal } from '@/components/CardModals';
import { SellerSettingsModal } from '@/components/SellerSettingsModal';

export default function SellerDashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [shopName, setShopName] = useState('');
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<'Listed' | 'Sold'>('Listed');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [copiedShop, setCopiedShop] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push('/login');
      } else {
        setUserId(data.user.id);
        fetchMyData(data.user.id);
      }
    });
  }, [router]);

  const fetchMyData = async (uid: string) => {
    setLoading(true);
    const [{ data: profile }, { data: myCards }] = await Promise.all([
      supabase.from('profiles').select('username').eq('id', uid).single(),
      supabase
        .from('cards')
        .select('*, profiles(username, whatsapp_number, preferred_bank, meetup_area, instagram)')
        .eq('seller_id', uid)
        .order('created_at', { ascending: false }),
    ]);

    if (profile?.username) setShopName(profile.username);
    if (myCards) setCards(myCards as unknown as CardItem[]);
    setLoading(false);
  };

  const handleShareShop = async () => { if (!userId) return; const url = `${window.location.origin}/?seller=${userId}`; const text = `Check out ${shopName || 'my shop'} on Brunei Football TCG!`; if (navigator.share) { try { await navigator.share({ title: shopName || 'Brunei Football TCG Shop', text, url }); return; } catch {} } await navigator.clipboard.writeText(`${text} ${url}`); setCopiedShop(true); setTimeout(() => setCopiedShop(false), 2500); };
  const handleMarkOneSold = async (card: any) => { const curQty = Number(card.quantity ?? 1); const nextQty = Math.max(0, curQty - 1); const nextSold = Number(card.sold_count ?? 0) + 1; const nextStatus = nextQty === 0 ? 'Sold' : 'Available'; await supabase.from('cards').update({ quantity: nextQty, sold_count: nextSold, status: nextStatus }).eq('id', card.id); setCards((prev: any[]) => prev.map((c) => c.id === card.id ? { ...c, quantity: nextQty, sold_count: nextSold, status: nextStatus } : c)); };
  const handleStatusChange = async (cardId: string, newStatus: 'Available' | 'Reserved' | 'Sold') => {
    await supabase.from('cards').update({ status: newStatus }).eq('id', cardId);
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, status: newStatus } : c)));
  };

  const handleEditSave = async (cardId: string, updates: Partial<CardItem>) => {
    const { error } = await supabase.from('cards').update(updates).eq('id', cardId);
    if (!error) {
      setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, ...updates } : c)));
    }
  };

  const togglePin = async (card: any) => { const next = !card.is_pinned; await supabase.from('cards').update({ is_pinned: next }).eq('id', card.id); setCards((prev) => prev.map((c) => (c.id === card.id ? { ...c, is_pinned: next } : c))); }; const handleDelete = async (cardId: string, title: string) => {
    if (!window.confirm(`Delete "${title}" permanently?`)) return;
    const { error } = await supabase.from('cards').delete().eq('id', cardId);
    if (!error) {
      setCards((prev) => prev.filter((c) => c.id !== cardId));
    }
  };

  const handleCopyShopLink = async () => {
    const url = `${window.location.origin}/?shop=${encodeURIComponent(shopName)}`;
    await navigator.clipboard.writeText(url);
    setCopiedShop(true);
    setTimeout(() => setCopiedShop(false), 2500);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/');
  };

  const listedCards = cards.filter((c) => c.status !== 'Sold');
  const soldCards = cards.filter((c) => c.status === 'Sold');
  const totalSalesBnd = soldCards.reduce((sum, c) => sum + Number(c.price_bnd || 0), 0);

  const displayedCards = (activeTab === 'Listed' ? listedCards : soldCards).filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.team_name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-20">
      <header className="sticky top-0 z-30 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <Link href="/" className="text-lg sm:text-xl font-bold text-emerald-400 text-center sm:text-left tracking-tight">
            Brunei Football TCG
          </Link>

          <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
            <nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 whitespace-nowrap">
              <Link href="/" className="px-3 py-1 rounded-lg text-xs font-medium text-zinc-400 hover:text-white transition">Market</Link>
              <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950">My Shop</span>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button type="button" onClick={() => setShowSettings(true)} title="Shop Settings" className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 p-2 rounded-xl text-zinc-300 hover:text-white transition">
                <Settings className="w-4 h-4" />
              </button>
              <button type="button" onClick={handleLogout} title="Log Out" className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 p-2 rounded-xl text-zinc-400 hover:text-red-400 transition">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Sell</h1>
            <p className="text-xs text-zinc-400">Manage your listings, track sales & share your shop</p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/sell/bulk"
              className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-xs sm:text-sm px-3.5 py-2.5 rounded-full transition"
            >
              <Layers className="w-4 h-4 text-emerald-400" />
              Bulk
            </Link>
            <button type="button" onClick={handleShareShop} className="flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/50 text-zinc-200 font-semibold text-xs sm:text-sm px-3.5 py-2.5 rounded-full transition"><Share2 className="w-4 h-4 text-emerald-400" /> {copiedShop ? 'Link Copied!' : 'Share Shop'}</button>
            <Link
              href="/sell"
              className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs sm:text-sm px-4 py-2.5 rounded-full transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add card
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-white">{listedCards.length}</p>
            <p className="text-xs text-zinc-400 mt-0.5">listed</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-emerald-400">{soldCards.length}</p>
            <p className="text-xs text-zinc-400 mt-0.5">sold</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-amber-400">
              B${totalSalesBnd.toFixed(0)}
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">sales total</p>
          </div>
        </div>

        {shopName && (
          <button
            type="button"
            onClick={handleCopyShopLink}
            className="w-full bg-zinc-900 hover:bg-zinc-800/80 border border-zinc-800 rounded-2xl p-3.5 flex items-center justify-between text-left transition"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-white">Your shop ({shopName})</p>
                <p className="text-xs text-zinc-400 truncate">
                  bruneifootballtcg.vercel.app/?shop={encodeURIComponent(shopName)}
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold text-emerald-400 shrink-0 ml-2">
              {copiedShop ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copiedShop ? 'Copied' : 'Share'}
            </span>
          </button>
        )}

        <div className="grid grid-cols-2 bg-zinc-900 border border-zinc-800 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveTab('Listed')}
            className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'Listed'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Listed ({listedCards.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('Sold')}
            className={`py-2 rounded-lg text-xs sm:text-sm font-semibold transition ${
              activeTab === 'Sold'
                ? 'bg-zinc-800 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sold ({soldCards.length})
          </button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by player, card title, or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>

        {loading ? (
          <p className="text-center text-zinc-400 py-12 text-sm">Loading your shop...</p>
        ) : displayedCards.length === 0 ? (
          <div className="text-center py-12 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
            <p className="text-zinc-400 text-sm">No {activeTab.toLowerCase()} cards found.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {displayedCards.map((card) => (
              <div
                key={card.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3 flex items-center gap-3"
              >
                <img
                  src={card.front_img_url}
                  alt={card.title}
                  className="w-14 h-20 object-cover rounded-lg bg-zinc-950 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm truncate">{card.title}</p>
                  <p className="text-xs text-zinc-400 truncate">
                    {card.brand} • {card.team_name} • {card.rarity}
                  </p>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">
                    B${Number(card.price_bnd).toFixed(2)}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-end sm:items-center gap-1.5 shrink-0">
                  <span className="text-[11px] text-zinc-400">{card.quantity ?? 1} left{Number(card.sold_count || 0) > 0 ? ` (${card.sold_count} sold)` : ""}</span><span className="text-[11px] text-zinc-400">{card.quantity ?? 1} left{Number(card.sold_count || 0) > 0 ? ` (${card.sold_count} sold)` : ""}</span><select
                    value={card.status}
            onChange={(e) =>
                      handleStatusChange(
                        card.id,
                        e.target.value as 'Available' | 'Reserved' | 'Sold'
                      )
                    }
                    className="bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-1.5 text-xs font-medium"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Sold">Sold</option>
                  </select>

                  <div className="flex items-center gap-1">
                    <button type="button" onClick={() => togglePin(card)} title={card.is_pinned ? "Unpin card" : "Pin to top of shop"} className={`p-2 rounded-lg border transition ${card.is_pinned ? "bg-amber-500/15 border-amber-500/40 text-amber-400" : "bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-amber-400"}`}><Pin className="w-4 h-4" /></button><button
                      type="button"
                      onClick={() => setEditingCard(card)}
                      className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-emerald-400"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(card.id, card.title)}
                      className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {editingCard && (
        <EditModal
          card={editingCard}
          onClose={() => setEditingCard(null)}
          onSave={handleEditSave}
        />
      )}

      {showSettings && userId && (
        <SellerSettingsModal
          userId={userId}
          onClose={() => setShowSettings(false)}
          onSaved={() => fetchMyData(userId)}
        />
      )}
    </div>
  );
}
