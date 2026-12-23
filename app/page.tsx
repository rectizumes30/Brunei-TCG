'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  PlusCircle,
  MessageCircle,
  LogOut,
  User,
  Pencil,
  Trash2,
  Eye,
  X,
  Heart,
  ShoppingBag,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  CARD_BRANDS,
  CARD_RARITIES,
  CLUB_LEAGUES,
  INTERNATIONAL_CONFEDS,
} from '@/data/footballData';
import { CardItem, DetailModal, EditModal } from '@/components/CardModals';
import { SellerSettingsModal } from '@/components/SellerSettingsModal';
import { BundleDrawer } from '@/components/BundleDrawer';
import { SellerStrip } from '@/components/SellerStrip';
import { SellerReview, SellerReviewModal } from '@/components/SellerReviewModal';

export default function HomePage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedRarity, setSelectedRarity] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLeague, setSelectedLeague] = useState('All');
  const [selectedTeam, setSelectedTeam] = useState('All');
  const [selectedSeller, setSelectedSeller] = useState<{ id: string; name: string } | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const [showFilters, setShowFilters] = useState(false); const [showFilters, setShowFilters] = useState(false); const [hideSold, setHideSold] = useState(false);
  const [onlyMyListings, setOnlyMyListings] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [bundleIds, setBundleIds] = useState<string[]>([]);

  const [viewingCard, setViewingCard] = useState<CardItem | null>(null);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);
  const [showSellerSettings, setShowSellerSettings] = useState(false);
  const [showBundleDrawer, setShowBundleDrawer] = useState(false);
  const [reviewingSeller, setReviewingSeller] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
    const savedFavs = localStorage.getItem('brunei_tcg_favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    fetchCards();
    fetchReviews();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cards')
      .select('*, profiles(username, whatsapp_number, preferred_bank, meetup_area, instagram)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const loaded = data as unknown as CardItem[];
      setCards(loaded);
      const shopParam = new URLSearchParams(window.location.search).get('shop'); if (shopParam) { const sm = loaded.find((c) => (c.profiles?.username || '').toLowerCase() === shopParam.toLowerCase()); if (sm) setSelectedSeller({ id: sm.seller_id, name: sm.profiles.username }); } const shopParam = new URLSearchParams(window.location.search).get('shop'); if (shopParam) { const sm = loaded.find((c) => (c.profiles?.username || '').toLowerCase() === shopParam.toLowerCase()); if (sm) setSelectedSeller({ id: sm.seller_id, name: sm.profiles.username }); } const sharedId = new URLSearchParams(window.location.search).get('card');
      if (sharedId) {
        const match = loaded.find((c) => c.id === sharedId);
        if (match) setViewingCard(match);
      }
    }
    setLoading(false);
  };
  const toggleFavorite = (cardId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      localStorage.setItem('brunei_tcg_favorites', JSON.stringify(next));
      return next;
    });
  };

  const toggleBundle = (card: CardItem) => {
    setBundleIds((prev) =>
      prev.includes(card.id) ? prev.filter((id) => id !== card.id) : [...prev, card.id]
    );
  };

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('seller_reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setReviews(data as SellerReview[]);
  };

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

  const handleDeleteCard = async (cardId: string, cardTitle: string) => {
    if (!window.confirm(`Delete "${cardTitle}" permanently?`)) return;
    const { error } = await supabase.from('cards').delete().eq('id', cardId);
    if (!error) {
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      setBundleIds((prev) => prev.filter((id) => id !== cardId));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setOnlyMyListings(false);
  };

  const generateWhatsAppUrl = (card: CardItem) => {
    const phone = card.profiles?.whatsapp_number?.replace(/\D/g, '') || '';
    const text = encodeURIComponent(
      `Hi ${card.profiles?.username}! I saw your card on Brunei Football TCG:\n` +
        `• Card: ${card.title} (${card.brand})\n` +
        `• Team: ${card.team_name}\n` +
        `• Price: BND $${Number(card.price_bnd).toFixed(2)}\n` +
        `Is it still available via ${card.profiles?.preferred_bank || 'Bank Transfer / Drop-off'}?`
    );
    return 'https://wa.me/' + phone + '?text=' + text;
  };

  const allLeagues =
    selectedCategory === 'Club'
      ? Object.keys(CLUB_LEAGUES)
      : selectedCategory === 'International'
      ? Object.keys(INTERNATIONAL_CONFEDS)
      : [...Object.keys(CLUB_LEAGUES), ...Object.keys(INTERNATIONAL_CONFEDS)];

  const availableTeams =
    selectedLeague !== 'All'
      ? CLUB_LEAGUES[selectedLeague] || INTERNATIONAL_CONFEDS[selectedLeague] || []
      : [];

  const filteredCards = cards
    .filter((card) => {
      const matchesSearch =
        card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.team_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesBrand = selectedBrand === 'All' || card.brand === selectedBrand;
      const matchesRarity = selectedRarity === 'All' || card.rarity === selectedRarity;
      const matchesCat = selectedCategory === 'All' || card.category === selectedCategory;
      const matchesLeague = selectedLeague === 'All' || card.league_or_confed === selectedLeague;
      const matchesTeam = selectedTeam === 'All' || card.team_name === selectedTeam;
      const matchesSeller = !selectedSeller || card.seller_id === selectedSeller.id;
      const matchesSold = !hideSold || card.status !== 'Sold';
      const matchesMine = !onlyMyListings || (userId && card.seller_id === userId);
      const matchesFav = !onlyFavorites || favorites.includes(card.id);

      return (
        matchesSearch &&
        matchesBrand &&
        matchesRarity &&
        matchesCat &&
        matchesLeague &&
        matchesTeam &&
        matchesSeller &&
        matchesSold &&
        matchesMine &&
        matchesFav
      );
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.price_bnd) - Number(b.price_bnd);
      if (sortBy === 'price_desc') return Number(b.price_bnd) - Number(a.price_bnd);
      return 0;
    });

  const bundleItems = cards.filter((c) => bundleIds.includes(c.id));
  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-20">
      <header className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-emerald-400">
              Brunei Football TCG
            </h1>
            <nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 mt-1 w-fit"><span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950">Market</span><Link href={userId ? "/dashboard" : "/login"} className="px-2.5 py-0.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white">My Shop</Link></nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowBundleDrawer(true)}
              className="relative flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg transition"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Bundle</span>
              {bundleItems.length > 0 && (
                <span className="bg-emerald-500 text-zinc-950 font-bold text-xs px-1.5 py-0.2 rounded-full">
                  {bundleItems.length}
                </span>
              )}
            </button>

            {userId ? (
              <>
                <Link
                  href="/sell"
                  className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs sm:text-sm px-3 py-2 rounded-lg transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Sell
                </Link>
                <Link
                  href="/sell/bulk"
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/40 text-emerald-400 font-semibold text-xs sm:text-sm px-2.5 py-2 rounded-lg transition"
                >
                  Bulk
                </Link>
                <button
                  type="button"
                  onClick={() => setShowSellerSettings(true)}
                  title="Shop Settings"
                  className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 hover:text-emerald-400"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log Out"
                  className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg transition"
              >
                <User className="w-4 h-4 text-emerald-400" />
                Seller Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-5">
        <div className="grid grid-cols-2 gap-3"><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5"><p className="text-xl sm:text-2xl font-bold text-white">{cards.filter((c) => c.status !== "Sold").length}</p><p className="text-xs text-zinc-400">Active listings</p></div><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5"><p className="text-xl sm:text-2xl font-bold text-emerald-400">{cards.filter((c) => c.status === "Sold").length}</p><p className="text-xs text-zinc-400">Sold</p></div></div><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search player, card title, or club..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-center justify-between"><button type="button" onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-zinc-200"><SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />{showFilters ? "Hide Filters" : "Filters"}</button><span className="text-xs text-zinc-500">Showing {filteredCards.length} cards</span></div>{showFilters && (<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Brands</option>
              {CARD_BRANDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              value={selectedRarity}
              onChange={(e) => setSelectedRarity(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Rarities</option>
              {CARD_RARITIES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>



            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedLeague('All');
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">Club & Intl</option>
              <option value="Club">Clubs Only</option>
              <option value="International">International</option>
            </select>

            <select
              value={selectedLeague}
              onChange={(e) => {
                setSelectedLeague(e.target.value);
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Leagues</option>
              {allLeagues.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <select
              value={selectedTeam}
              disabled={selectedLeague === 'All'}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs disabled:opacity-40"
            >
              <option value="All">All Teams</option>
              {availableTeams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          )})}<div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setHideSold(!hideSold)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                hideSold
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {hideSold ? '✓ Hiding Sold' : 'Hide Sold'}
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                onlyFavorites
                  ? 'bg-rose-500/15 border-rose-500 text-rose-400'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              Watchlist ({favorites.length})
            </button>

            {userId && (
              <button
                type="button"
                onClick={() => setOnlyMyListings(!onlyMyListings)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  onlyMyListings
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                My Listings ({cards.filter((c) => c.seller_id === userId).length})
              </button>
            )}

            {selectedSeller && (
              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1 text-xs">
                <span>
                  Shop: <strong className="text-emerald-400">{selectedSeller.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSeller(null)}
                  className="text-zinc-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
        <SellerStrip
          cards={cards}
          reviews={reviews}
          selectedSellerId={selectedSeller?.id || null}
          onSelectSeller={setSelectedSeller}
          onOpenReviews={setReviewingSeller}
        />

        {loading ? (
          <div className="text-center py-16 text-zinc-400">Loading Brunei cards...</div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
            <p className="text-zinc-300 font-medium">No football cards found.</p>
            <p className="text-zinc-500 text-sm mt-1">
              Try clearing filters or list a card for Brunei collectors!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCards.map((card) => {
              const isOwner = userId === card.seller_id;
              const isFav = favorites.includes(card.id);
              const inBundle = bundleIds.includes(card.id);

              return (
                <div
                  key={card.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-zinc-950">
                      <img
                        src={card.front_img_url}
                        alt={card.title}
                        onClick={() => setViewingCard(card)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavorite(card.id)}
                        className="absolute top-2.5 left-2.5 p-2 rounded-full bg-zinc-950/80 border border-zinc-800 text-zinc-300 hover:text-rose-400"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>

                      <span
                        className={`absolute top-2.5 right-2.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          card.status === 'Available'
                            ? 'bg-emerald-500 text-zinc-950'
                            : card.status === 'Reserved'
                            ? 'bg-amber-400 text-zinc-950'
                            : 'bg-zinc-700 text-zinc-200'
                        }`}
                      >
                        {card.status}
                      </span>

                      <span
                        onClick={() => setViewingCard(card)}
                        className="absolute bottom-2.5 left-2.5 flex items-center gap-1 bg-zinc-950/80 text-xs px-2.5 py-1 rounded-full text-zinc-200 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        {card.back_img_url ? 'Front & Back' : 'Inspect'}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>{card.brand}</span>
                        <span>{card.team_name}</span>
                      </div>
                      <h2
                        onClick={() => setViewingCard(card)}
                        className="font-semibold text-base leading-snug line-clamp-1 cursor-pointer hover:text-emerald-400"
                      >
                        {card.title}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        {card.rarity} • {card.condition}
                      </p>
                      <p className="text-lg font-bold text-emerald-400 pt-1">
                        BND ${Number(card.price_bnd).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 pt-0 space-y-2">
                    <div className="text-xs text-zinc-400 border-t border-zinc-800 pt-2 space-y-1">
                      <div className="flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSeller({
                              id: card.seller_id,
                              name: card.profiles?.username || 'Seller',
                            })
                          }
                          className="hover:text-emerald-400 underline decoration-zinc-700 font-medium text-zinc-200"
                        >
                          {card.profiles?.username}
                        </button>
                        <span className="text-zinc-300">{card.profiles?.preferred_bank}</span>
                      </div>
                      <div className="flex items-center gap-1 text-zinc-400">
                        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">
                          {card.profiles?.meetup_area || 'Gadong / Kiulap'}
                        </span>
                      </div>
                    </div>

                    {isOwner ? (
                      <div className="flex gap-1.5">
                        <select
                          value={card.status}
                          onChange={(e) =>
                            handleStatusChange(
                              card.id,
                              e.target.value as 'Available' | 'Reserved' | 'Sold'
                            )
                          }
                          className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-2 text-xs font-medium"
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Sold">Sold</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setEditingCard(card)}
                          title="Edit Price & Details"
                          className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-emerald-400"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id, card.title)}
                          title="Delete Listing"
                          className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : card.status === 'Sold' ? (
                      <div className="w-full text-center py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-500">
                        Sold Out
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleBundle(card)}
                          className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition ${
                            inBundle
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                              : 'bg-zinc-950 border-zinc-700 text-zinc-300 hover:border-emerald-500'
                          }`}
                        >
                          {inBundle ? '✓ Bundle' : '+ Bundle'}
                        </button>
                        <a
                          href={generateWhatsAppUrl(card)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-zinc-950 transition"
                        >
                          <MessageCircle className="w-4 h-4" />
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {viewingCard && (
        <DetailModal
          card={viewingCard}
          onClose={() => setViewingCard(null)}
          whatsappUrl={generateWhatsAppUrl(viewingCard)}
          onFilterSeller={(id, name) => setSelectedSeller({ id, name })}
          inBundle={bundleIds.includes(viewingCard.id)}
          onToggleBundle={toggleBundle}
        />
      )}

      {editingCard && (
        <EditModal
          card={editingCard}
          onClose={() => setEditingCard(null)}
          onSave={handleEditSave}
        />
      )}

      {showSellerSettings && userId && (
        <SellerSettingsModal
          userId={userId}
          onClose={() => setShowSellerSettings(false)}
          onSaved={fetchCards}
        />
      )}

      {showBundleDrawer && (
        <BundleDrawer
          items={bundleItems}
          onRemove={(id) => setBundleIds((prev) => prev.filter((item) => item !== id))}
          onClear={() => setBundleIds([])}
          onClose={() => setShowBundleDrawer(false)}
        />
      )}
      {reviewingSeller && (
        <SellerReviewModal
          sellerId={reviewingSeller.id}
          sellerName={reviewingSeller.name}
          reviews={reviews}
          onClose={() => setReviewingSeller(null)}
          onReviewAdded={fetchReviews}
        />
      )}
    </div>
  );
}<nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 mt-1 w-fit"><span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950">Market</span><Link href={userId ? "/dashboard" : "/login"} className="px-2.5 py-0.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white">My Shop</Link></nav>e client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  PlusCircle,
  MessageCircle,
  LogOut,
  User,
  Pencil,
  Trash2,
  Eye,
  X,
  Heart,
  ShoppingBag,
  Settings,
  SlidersHorizontal,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  CARD_BRANDS,
  CARD_RARITIES,
  CLUB_LEAGUES,
  INTERNATIONAL_CONFEDS,
} from '@/data/footballData';
import { CardItem, DetailModal, EditModal } from '@/components/CardModals';
import { SellerSettingsModal } from '@/components/SellerSettingsModal';
import { BundleDrawer } from '@/components/BundleDrawer';
import { SellerStrip } from '@/components/SellerStrip';
import { SellerReview, SellerReviewModal } from '@/components/SellerReviewModal';

export default function HomePage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedRarity, setSelectedRarity] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLeague, setSelectedLeague] = useState('All');
  const [selectedTeam, setSelectedTeam] = useState('All');
  const [selectedSeller, setSelectedSeller] = useState<{ id: string; name: string } | null>(null);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');

  const [showFilters, setShowFilters] = useState(false); const [showFilters, setShowFilters] = useState(false); const [hideSold, setHideSold] = useState(false);
  const [onlyMyListings, setOnlyMyListings] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [favorites, setFavorites] = useState<string[]>([]);
  const [bundleIds, setBundleIds] = useState<string[]>([]);

  const [viewingCard, setViewingCard] = useState<CardItem | null>(null);
  const [editingCard, setEditingCard] = useState<CardItem | null>(null);
  const [showSellerSettings, setShowSellerSettings] = useState(false);
  const [showBundleDrawer, setShowBundleDrawer] = useState(false);
  const [reviewingSeller, setReviewingSeller] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
    const savedFavs = localStorage.getItem('brunei_tcg_favorites');
    if (savedFavs) setFavorites(JSON.parse(savedFavs));
    fetchCards();
    fetchReviews();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cards')
      .select('*, profiles(username, whatsapp_number, preferred_bank, meetup_area, instagram)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const loaded = data as unknown as CardItem[];
      setCards(loaded);
      const shopParam = new URLSearchParams(window.location.search).get('shop'); if (shopParam) { const sm = loaded.find((c) => (c.profiles?.username || '').toLowerCase() === shopParam.toLowerCase()); if (sm) setSelectedSeller({ id: sm.seller_id, name: sm.profiles.username }); } const shopParam = new URLSearchParams(window.location.search).get('shop'); if (shopParam) { const sm = loaded.find((c) => (c.profiles?.username || '').toLowerCase() === shopParam.toLowerCase()); if (sm) setSelectedSeller({ id: sm.seller_id, name: sm.profiles.username }); } const sharedId = new URLSearchParams(window.location.search).get('card');
      if (sharedId) {
        const match = loaded.find((c) => c.id === sharedId);
        if (match) setViewingCard(match);
      }
    }
    setLoading(false);
  };
  const toggleFavorite = (cardId: string) => {
    setFavorites((prev) => {
      const next = prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      localStorage.setItem('brunei_tcg_favorites', JSON.stringify(next));
      return next;
    });
  };

  const toggleBundle = (card: CardItem) => {
    setBundleIds((prev) =>
      prev.includes(card.id) ? prev.filter((id) => id !== card.id) : [...prev, card.id]
    );
  };

  const fetchReviews = async () => {
    const { data } = await supabase
      .from('seller_reviews')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setReviews(data as SellerReview[]);
  };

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

  const handleDeleteCard = async (cardId: string, cardTitle: string) => {
    if (!window.confirm(`Delete "${cardTitle}" permanently?`)) return;
    const { error } = await supabase.from('cards').delete().eq('id', cardId);
    if (!error) {
      setCards((prev) => prev.filter((c) => c.id !== cardId));
      setBundleIds((prev) => prev.filter((id) => id !== cardId));
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
    setOnlyMyListings(false);
  };

  const generateWhatsAppUrl = (card: CardItem) => {
    const phone = card.profiles?.whatsapp_number?.replace(/\D/g, '') || '';
    const text = encodeURIComponent(
      `Hi ${card.profiles?.username}! I saw your card on Brunei Football TCG:\n` +
        `• Card: ${card.title} (${card.brand})\n` +
        `• Team: ${card.team_name}\n` +
        `• Price: BND $${Number(card.price_bnd).toFixed(2)}\n` +
        `Is it still available via ${card.profiles?.preferred_bank || 'Bank Transfer / Drop-off'}?`
    );
    return 'https://wa.me/' + phone + '?text=' + text;
  };

  const allLeagues =
    selectedCategory === 'Club'
      ? Object.keys(CLUB_LEAGUES)
      : selectedCategory === 'International'
      ? Object.keys(INTERNATIONAL_CONFEDS)
      : [...Object.keys(CLUB_LEAGUES), ...Object.keys(INTERNATIONAL_CONFEDS)];

  const availableTeams =
    selectedLeague !== 'All'
      ? CLUB_LEAGUES[selectedLeague] || INTERNATIONAL_CONFEDS[selectedLeague] || []
      : [];

  const filteredCards = cards
    .filter((card) => {
      const matchesSearch =
        card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.team_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesBrand = selectedBrand === 'All' || card.brand === selectedBrand;
      const matchesRarity = selectedRarity === 'All' || card.rarity === selectedRarity;
      const matchesCat = selectedCategory === 'All' || card.category === selectedCategory;
      const matchesLeague = selectedLeague === 'All' || card.league_or_confed === selectedLeague;
      const matchesTeam = selectedTeam === 'All' || card.team_name === selectedTeam;
      const matchesSeller = !selectedSeller || card.seller_id === selectedSeller.id;
      const matchesSold = !hideSold || card.status !== 'Sold';
      const matchesMine = !onlyMyListings || (userId && card.seller_id === userId);
      const matchesFav = !onlyFavorites || favorites.includes(card.id);

      return (
        matchesSearch &&
        matchesBrand &&
        matchesRarity &&
        matchesCat &&
        matchesLeague &&
        matchesTeam &&
        matchesSeller &&
        matchesSold &&
        matchesMine &&
        matchesFav
      );
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return Number(a.price_bnd) - Number(b.price_bnd);
      if (sortBy === 'price_desc') return Number(b.price_bnd) - Number(a.price_bnd);
      return 0;
    });

  const bundleItems = cards.filter((c) => bundleIds.includes(c.id));
  return (
    <div className="min-h-screen bg-zinc-950 text-white pb-20">
      <header className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-emerald-400">
              Brunei Football TCG
            </h1>
            <nav className="flex items-center gap-1 bg-zinc-900 p-1 rounded-xl border border-zinc-800 mt-1 w-fit"><span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-emerald-500 text-zinc-950">Market</span><Link href={userId ? "/dashboard" : "/login"} className="px-2.5 py-0.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-white">My Shop</Link></nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setShowBundleDrawer(true)}
              className="relative flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg transition"
            >
              <ShoppingBag className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Bundle</span>
              {bundleItems.length > 0 && (
                <span className="bg-emerald-500 text-zinc-950 font-bold text-xs px-1.5 py-0.2 rounded-full">
                  {bundleItems.length}
                </span>
              )}
            </button>

            {userId ? (
              <>
                <Link
                  href="/sell"
                  className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-xs sm:text-sm px-3 py-2 rounded-lg transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Sell
                </Link>
                <Link
                  href="/sell/bulk"
                  className="flex items-center gap-1 bg-zinc-900 hover:bg-zinc-800 border border-emerald-500/40 text-emerald-400 font-semibold text-xs sm:text-sm px-2.5 py-2 rounded-lg transition"
                >
                  Bulk
                </Link>
                <button
                  type="button"
                  onClick={() => setShowSellerSettings(true)}
                  title="Shop Settings"
                  className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300 hover:text-emerald-400"
                >
                  <Settings className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  title="Log Out"
                  className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-400 hover:text-white"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs sm:text-sm font-medium px-3 py-2 rounded-lg transition"
              >
                <User className="w-4 h-4 text-emerald-400" />
                Seller Login
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-5">
        <div className="grid grid-cols-2 gap-3"><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5"><p className="text-xl sm:text-2xl font-bold text-white">{cards.filter((c) => c.status !== "Sold").length}</p><p className="text-xs text-zinc-400">Active listings</p></div><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5"><p className="text-xl sm:text-2xl font-bold text-emerald-400">{cards.filter((c) => c.status === "Sold").length}</p><p className="text-xs text-zinc-400">Sold</p></div></div><div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 space-y-3">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search player, card title, or club..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
              className="bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2.5 text-xs sm:text-sm"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex items-center justify-between"><button type="button" onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-zinc-200"><SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />{showFilters ? "Hide Filters" : "Filters"}</button><span className="text-xs text-zinc-500">Showing {filteredCards.length} cards</span></div>{showFilters && (<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 pt-1">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Brands</option>
              {CARD_BRANDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              value={selectedRarity}
              onChange={(e) => setSelectedRarity(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Rarities</option>
              {CARD_RARITIES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>



            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedLeague('All');
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">Club & Intl</option>
              <option value="Club">Clubs Only</option>
              <option value="International">International</option>
            </select>

            <select
              value={selectedLeague}
              onChange={(e) => {
                setSelectedLeague(e.target.value);
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs"
            >
              <option value="All">All Leagues</option>
              {allLeagues.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <select
              value={selectedTeam}
              disabled={selectedLeague === 'All'}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs disabled:opacity-40"
            >
              <option value="All">All Teams</option>
              {availableTeams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          )})}<div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => setHideSold(!hideSold)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                hideSold
                  ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {hideSold ? '✓ Hiding Sold' : 'Hide Sold'}
            </button>

            <button
              type="button"
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                onlyFavorites
                  ? 'bg-rose-500/15 border-rose-500 text-rose-400'
                  : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              Watchlist ({favorites.length})
            </button>

            {userId && (
              <button
                type="button"
                onClick={() => setOnlyMyListings(!onlyMyListings)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                  onlyMyListings
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-700'
                }`}
              >
                My Listings ({cards.filter((c) => c.seller_id === userId).length})
              </button>
            )}

            {selectedSeller && (
              <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-full px-3 py-1 text-xs">
                <span>
                  Shop: <strong className="text-emerald-400">{selectedSeller.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedSeller(null)}
                  className="text-zinc-300 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>
        <SellerStrip
          cards={cards}
          reviews={reviews}
          selectedSellerId={selectedSeller?.id || null}
          onSelectSeller={setSelectedSeller}
          onOpenReviews={setReviewingSeller}
        />

        {loading ? (
          <div className="text-center py-16 text-zinc-400">Loading Brunei cards...</div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
            <p className="text-zinc-300 font-medium">No football cards found.</p>
            <p className="text-zinc-500 text-sm mt-1">
              Try clearing filters or list a card for Brunei collectors!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCards.map((card) => {
              const isOwner = userId === card.seller_id;
              const isFav = favorites.includes(card.id);
              const inBundle = bundleIds.includes(card.id);

              return (
                <div
                  key={card.id}
                  className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <div className="relative aspect-[3/4] bg-zinc-950">
                      <img
                        src={card.front_img_url}
                        alt={card.title}
                        onClick={() => setViewingCard(card)}
                        className="w-full h-full object-cover cursor-pointer"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavorite(card.id)}
                        className="absolute top-2.5 left-2.5 p-2 rounded-full bg-zinc-950/80 border border-zinc-800 text-zinc-300 hover:text-rose-400"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>

                      <span
                        className={`absolute top-2.5 right-2.5 text-xs font-semibold px-2.5 py-1 rounded-full ${
                          card.status === 'Available'
                            ? 'bg-emerald-500 text-zinc-950'
                            : card.status === 'Reserved'
                            ? 'bg-amber-400 text-zinc-950'
                            : 'bg-zinc-700 text-zinc-200'
                        }`}
                      >
                        {card.status}
                      </span>

                      <span
                        onClick={() => setViewingCard(card)}
                        className="absolute bottom-2.5 left-2.5 flex items-center gap-1 bg-zinc-950/80 text-xs px-2.5 py-1 rounded-full text-zinc-200 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        {card.back_img_url ? 'Front & Back' : 'Inspect'}
                      </span>
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>{card.brand}</span>
                        <span>{card.team_name}</span>
                      </div>
                      <h2
                        onClick={() => setViewingCard(card)}
                        className="font-semibold text-base leading-snug line-clamp-1 cursor-pointer hover:text-emerald-400"
                      >
                        {card.title}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        {card.rarity} • {card.condition}
                      </p>
                      <p className="text-lg font-bold text-emerald-400 pt-1">
                        BND ${Number(card.price_bnd).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 pt-0 space-y-2">
                    <div className="text-xs text-zinc-400 border-t border-zinc-800 pt-2 space-y-1">
                      <div className="flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedSeller({
                              id: card.seller_id,
                              name: card.profiles?.username || 'Seller',
                            })
                          }
                          className="hover:text-emerald-400 underline decoration-zinc-700 font-medium text-zinc-200"
                        >
                          {card.profiles?.username}
                        </button>
                        <span className="text-zinc-300">{card.profiles?.preferred_bank}</span>
                      </div>
                      <div className="flex items-center gap-1 text-zinc-400">
                        <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">
                          {card.profiles?.meetup_area || 'Gadong / Kiulap'}
                        </span>
                      </div>
                    </div>

                    {isOwner ? (
                      <div className="flex gap-1.5">
                        <select
                          value={card.status}
                          onChange={(e) =>
                            handleStatusChange(
                              card.id,
                              e.target.value as 'Available' | 'Reserved' | 'Sold'
                            )
                          }
                          className="flex-1 bg-zinc-950 border border-zinc-700 rounded-lg px-2 py-2 text-xs font-medium"
                        >
                          <option value="Available">Available</option>
                          <option value="Reserved">Reserved</option>
                          <option value="Sold">Sold</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => setEditingCard(card)}
                          title="Edit Price & Details"
                          className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-emerald-400"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCard(card.id, card.title)}
                          title="Delete Listing"
                          className="p-2 bg-zinc-950 border border-zinc-700 rounded-lg text-zinc-300 hover:text-red-400"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : card.status === 'Sold' ? (
                      <div className="w-full text-center py-2 rounded-lg text-sm font-semibold bg-zinc-800 text-zinc-500">
                        Sold Out
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => toggleBundle(card)}
                          className={`px-2.5 py-2 rounded-lg text-xs font-semibold border transition ${
                            inBundle
                              ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                              : 'bg-zinc-950 border-zinc-700 text-zinc-300 hover:border-emerald-500'
                          }`}
                        >
                          {inBundle ? '✓ Bundle' : '+ Bundle'}
                        </button>
                        <a
                          href={generateWhatsAppUrl(card)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-emerald-500 hover:bg-emerald-600 text-zinc-950 transition"
                        >
                          <MessageCircle className="w-4 h-4" />
                          WhatsApp
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {viewingCard && (
        <DetailModal
          card={viewingCard}
          onClose={() => setViewingCard(null)}
          whatsappUrl={generateWhatsAppUrl(viewingCard)}
          onFilterSeller={(id, name) => setSelectedSeller({ id, name })}
          inBundle={bundleIds.includes(viewingCard.id)}
          onToggleBundle={toggleBundle}
        />
      )}

      {editingCard && (
        <EditModal
          card={editingCard}
          onClose={() => setEditingCard(null)}
          onSave={handleEditSave}
        />
      )}

      {showSellerSettings && userId && (
        <SellerSettingsModal
          userId={userId}
          onClose={() => setShowSellerSettings(false)}
          onSaved={fetchCards}
        />
      )}

      {showBundleDrawer && (
        <BundleDrawer
          items={bundleItems}
          onRemove={(id) => setBundleIds((prev) => prev.filter((item) => item !== id))}
          onClear={() => setBundleIds([])}
          onClose={() => setShowBundleDrawer(false)}
        />
      )}
      {reviewingSeller && (
        <SellerReviewModal
          sellerId={reviewingSeller.id}
          sellerName={reviewingSeller.name}
          reviews={reviews}
          onClose={() => setReviewingSeller(null)}
          onReviewAdded={fetchReviews}
        />
      )}
    </div>
  );
}
