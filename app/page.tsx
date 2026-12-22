'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, PlusCircle, MessageCircle, LogOut, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { CARD_BRANDS, CLUB_LEAGUES, INTERNATIONAL_CONFEDS } from '@/data/footballData';

interface CardItem {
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
  };
}

export default function HomePage() {
  const [cards, setCards] = useState<CardItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLeague, setSelectedLeague] = useState('All');
  const [selectedTeam, setSelectedTeam] = useState('All');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id || null);
    });
    fetchCards();
  }, []);

  const fetchCards = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cards')
      .select('*, profiles(username, whatsapp_number, preferred_bank)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCards(data as unknown as CardItem[]);
    }
    setLoading(false);
  };

  const handleStatusChange = async (cardId: string, newStatus: 'Available' | 'Reserved' | 'Sold') => {
    await supabase.from('cards').update({ status: newStatus }).eq('id', cardId);
    setCards((prev) =>
      prev.map((c) => (c.id === cardId ? { ...c, status: newStatus } : c))
    );
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUserId(null);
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
    return "https://wa.me/" + phone + "?text=" + text;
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

  const filteredCards = cards.filter((card) => {
    const matchesSearch =
      card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.team_name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBrand = selectedBrand === 'All' || card.brand === selectedBrand;
    const matchesCat = selectedCategory === 'All' || card.category === selectedCategory;
    const matchesLeague = selectedLeague === 'All' || card.league_or_confed === selectedLeague;
    const matchesTeam = selectedTeam === 'All' || card.team_name === selectedTeam;

    return matchesSearch && matchesBrand && matchesCat && matchesLeague && matchesTeam;
  });
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="sticky top-0 z-20 bg-zinc-950/90 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-emerald-400">
              Brunei Football TCG
            </h1>
            <p className="text-xs text-zinc-400 hidden sm:block">
              Buy & Sell Football Cards in Brunei Darussalam
            </p>
          </div>

          <div className="flex items-center gap-2">
            {userId ? (
              <>
                <Link
                  href="/sell"
                  className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm px-3.5 py-2 rounded-lg transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  Sell Card
                </Link>
                <button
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
                className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-sm font-medium px-3.5 py-2 rounded-lg transition"
              >
                <User className="w-4 h-4 text-emerald-400" />
                Seller Login / Sign Up
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 space-y-6">
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search player, card title, or club (e.g. Messi, Arsenal, Yamal)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm"
            >
              <option value="All">All Brands</option>
              {CARD_BRANDS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setSelectedLeague('All');
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm"
            >
              <option value="All">Club & International</option>
              <option value="Club">Clubs Only</option>
              <option value="International">International Only</option>
            </select>

            <select
              value={selectedLeague}
              onChange={(e) => {
                setSelectedLeague(e.target.value);
                setSelectedTeam('All');
              }}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm"
            >
              <option value="All">All Leagues / Confeds</option>
              {allLeagues.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>

            <select
              value={selectedTeam}
              disabled={selectedLeague === 'All'}
              onChange={(e) => setSelectedTeam(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs sm:text-sm disabled:opacity-40"
            >
              <option value="All">All Teams</option>
              {availableTeams.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-zinc-400">Loading Brunei cards...</div>
        ) : filteredCards.length === 0 ? (
          <div className="text-center py-16 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
            <p className="text-zinc-300 font-medium">No football cards found yet.</p>
            <p className="text-zinc-500 text-sm mt-1">
              Be the first to list your cards for Brunei collectors!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filteredCards.map((card) => {
              const isOwner = userId === card.seller_id;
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
                        className="w-full h-full object-cover"
                      />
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
                    </div>

                    <div className="p-3.5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <span>{card.brand}</span>
                        <span>{card.team_name}</span>
                      </div>
                      <h2 className="font-semibold text-base leading-snug line-clamp-1">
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
                    <div className="text-xs text-zinc-400 border-t border-zinc-800 pt-2 flex justify-between">
                      <span>Seller: {card.profiles?.username}</span>
                      <span className="text-zinc-300">{card.profiles?.preferred_bank}</span>
                    </div>

                    {isOwner ? (
                      <select
                        value={card.status}
                        onChange={(e) =>
                          handleStatusChange(
                            card.id,
                            e.target.value as 'Available' | 'Reserved' | 'Sold'
                          )
                        }
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg px-2.5 py-2 text-xs font-medium"
                      >
                        <option value="Available">Status: Available</option>
                        <option value="Reserved">Status: Reserved</option>
                        <option value="Sold">Status: Sold</option>
                      </select>
                    ) : (
                      <a
                        href={generateWhatsAppUrl(card)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-sm font-semibold transition ${
                          card.status === 'Sold'
                            ? 'bg-zinc-800 text-zinc-500 pointer-events-none'
                            : 'bg-emerald-500 hover:bg-emerald-600 text-zinc-950'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4" />
                        {card.status === 'Sold' ? 'Sold Out' : 'Buy via WhatsApp'}
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}


