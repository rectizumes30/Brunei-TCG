'use client';
'<div className="mt-2 flex items-center gap-2"><span className="text-xs text-zinc-400">Copies Available:</span><input type="number" min="1" max="99" value={quantity} onChange={(e) => setQuantity(Math.max(1, Number(e.target.value || 1)))} className="w-20 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-sm text-white" /></div>use client';
import { CardScannerModal } from '@/components/CardScannerModal';
import { compressCardImage } from '@/lib/compressImage';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import imageCompression from 'browser-image-compression';
import { supabase } from '@/lib/supabase';
import {
  CARD_BRANDS,
  CARD_RARITIES,
  CARD_CONDITIONS,
  CLUB_LEAGUES,
  INTERNATIONAL_CONFEDS,
  ALL_CLUB_TEAMS,
  ALL_NATIONAL_TEAMS,
  getConfederationForCountry,
} from '@/data/footballData';

export default function SellPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [brand, setBrand] = useState<string>(CARD_BRANDS[0]); const [customBrand, setCustomBrand] = useState('');
  const [setName, setSetName] = useState('');
  const [category, setCategory] = useState<'Club' | 'International'>('Club');
  const [leagueOrConfed, setLeagueOrConfed] = useState<string>(Object.keys(CLUB_LEAGUES)[0]);
  const [countryQuery, setCountryQuery] = useState('');
  const [showCountryList, setShowCountryList] = useState(false);
  const [showClubList, setShowClubList] = useState(false);
  const [teamName, setTeamName] = useState<string>(CLUB_LEAGUES['Premier League'][0]);
  const [rarity, setRarity] = useState<string>(CARD_RARITIES[0]);
  const [condition, setCondition] = useState<string>(CARD_CONDITIONS[0]);
  const [priceBnd, setPriceBnd] = useState('');
  const [quantity, setQuantity] = useState<string>('1');
  const [serialNumber, setSerialNumber] = useState('');
  const [gradingCompany, setGradingCompany] = useState('');
  const [gradeValue, setGradeValue] = useState('');
  const [certNumber, setCertNumber] = useState('');
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [backFile, setBackFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false); const [scanTarget, setScanTarget] = useState<'front' | 'back' | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        router.push('/login');
      } else {
        setUserId(data.user.id);
      }
    });
  }, [router]);

  const handleCategoryChange = (newCat: 'Club' | 'International') => {
    setCategory(newCat);
    if (newCat === 'Club') {
      const firstLeague = Object.keys(CLUB_LEAGUES)[0];
      setLeagueOrConfed(firstLeague);
      setTeamName(CLUB_LEAGUES[firstLeague][0]);
    } else {
      const firstConfed = Object.keys(INTERNATIONAL_CONFEDS)[0];
      setLeagueOrConfed(firstConfed);
      setTeamName(INTERNATIONAL_CONFEDS[firstConfed][0]);
    }
  };

  const handleLeagueChange = (newLeague: string) => {
    setLeagueOrConfed(newLeague);
    const teams = category === 'Club' ? CLUB_LEAGUES[newLeague] : INTERNATIONAL_CONFEDS[newLeague];
    setTeamName(teams?.[0] || '');
  };

  const uploadCompressedImage = async (file: File, folder: string) => {
    const compressed = await imageCompression(file, {
      maxSizeMB: 0.6,
      maxWidthOrHeight: 1200,
      useWebWorker: true,
    });
    const fileExt = file.name.split('.').pop() || 'jpg';
    const filePath = `${userId}/${Date.now()}-${folder}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('card-images')
      .upload(filePath, compressed);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage.from('card-images').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !frontFile) return;

    setLoading(true);
    setError('');

    try {
      const frontImgUrl = await uploadCompressedImage(frontFile, 'front');
      const backImgUrl = backFile ? await uploadCompressedImage(backFile, 'back') : null;

      const { error: insertError } = await supabase.from('cards').insert({
        seller_id: userId,
        title: title.trim() || `${playerName.trim()} — ${brand === 'Other' && customBrand.trim() ? customBrand.trim() : brand} ${setName.trim() || rarity}`.trim(),
        player_name: playerName.trim(),
        brand: brand === 'Other' && customBrand.trim() ? customBrand.trim() : brand,
        set_name: setName.trim() || null,
        category,
        league_or_confed: leagueOrConfed,
        team_name: teamName,
        rarity,
        condition,
        price_bnd: parseFloat(priceBnd),
        quantity: Math.max(1, Number(quantity) || 1),
        sold_count: 0,
        serial_number: serialNumber.trim() || null,
        grading_company: gradingCompany.trim() || null,
        grade_value: gradeValue.trim() || null,
        cert_number: certNumber.trim() || null,
        front_img_url: frontImgUrl,
        back_img_url: backImgUrl,
        status: 'Available',
      });

      if (insertError) throw insertError;

      router.push('/');
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to list card');
    } finally {
      setLoading(false);
    }
  };

  const currentGroups = category === 'Club' ? CLUB_LEAGUES : INTERNATIONAL_CONFEDS;
  const currentTeams = currentGroups[leagueOrConfed] || [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 md:p-8">
      <div className="max-w-xl mx-auto bg-zinc-900 border border-zinc-800 rounded-2xl p-6">
        <Link href="/" className="text-sm text-emerald-400 hover:underline">
          ← Back to Marketplace
        </Link>
        <h1 className="text-2xl font-bold mt-2">List a Football Card</h1>
        <p className="text-zinc-400 text-sm">Fill in your card details for Brunei collectors.</p>

        {error && (
          <div className="mt-4 p-3 bg-red-500/10 border border-red-500/40 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Card Title (Optional)</span>
              <input
                type="text"
                
                placeholder="Optional — e.g. 100 Club, Refractor (auto-fills if blank)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Player Name *</span>
              <input
                type="text"
                required
                placeholder="e.g. Lamine Yamal"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Brand *</span>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              >
                {CARD_BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>{brand === 'Other' && (<input type="text" placeholder="Custom brand (optional — defaults to Other)" value={customBrand} onChange={(e) => setCustomBrand(e.target.value)} className="w-full mt-2 bg-zinc-950 border border-emerald-500/40 rounded-xl px-3 py-2 text-xs" />)}
            </div>
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Set / Season</span>
              <input
                type="text"
                placeholder="e.g. Match Attax 26/27"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            {(['Club', 'International'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium border transition ${
                  category === cat
                    ? 'bg-emerald-500 text-zinc-950 border-emerald-500'
                    : 'bg-zinc-950 text-zinc-300 border-zinc-800'
                }`}
              >
                {cat} Team
              </button>
            ))}
          </div>

          {category === "Club" ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="block text-sm text-zinc-300 mb-1">League *</span>
                <select value={leagueOrConfed} onChange={(e) => { const g = e.target.value; setLeagueOrConfed(g); setTeamName(""); setShowClubList(true); }} className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white">
                  {Object.keys(CLUB_LEAGUES).map((group) => (<option key={group} value={group}>{group}</option>))}
                </select>
              </div>
              <div className="relative"><span className="block text-sm text-zinc-300 mb-1">Club / Team *</span><input type="text" value={teamName} onFocus={() => setShowClubList(true)} onBlur={() => setTimeout(() => setShowClubList(false), 180)} onChange={(e) => { setTeamName(e.target.value); setShowClubList(true); }} placeholder={leagueOrConfed === 'Other / Lower Division' ? 'Type any club name...' : `Type ${leagueOrConfed} club (e.g. Hull City)...`} required className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none" />{showClubList && teamName.trim().length > 0 && (() => { const matches = ALL_CLUB_TEAMS.filter((t) => t.toLowerCase().includes(teamName.trim().toLowerCase()) && t.toLowerCase() !== teamName.trim().toLowerCase()).slice(0, 8); return matches.length > 0 ? (<div className="absolute z-30 left-0 right-0 mt-1 max-h-44 overflow-y-auto bg-zinc-950 border border-zinc-700 rounded-xl divide-y divide-zinc-800/80 shadow-2xl">{matches.map((t) => (<button key={t} type="button" onMouseDown={() => { setTeamName(t); setShowClubList(false); }} className="w-full text-left px-3.5 py-2 text-sm text-zinc-200 hover:bg-emerald-500/20 hover:text-emerald-300">{t}</button>))}</div>) : null; })()}</div>
            </div>
          ) : (
            <div className="relative">
              <span className="block text-sm text-zinc-300 mb-1">Country / National Team *</span>
              <input type="text" value={countryQuery || teamName} onFocus={() => setShowCountryList(true)} onChange={(e) => { const v = e.target.value; setCountryQuery(v); setTeamName(v); setLeagueOrConfed(getConfederationForCountry(v)); setShowCountryList(true); }} placeholder="Type country name (e.g. Brazil, Argentina, Brunei...)" required className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none" />
              {showCountryList && (
                <div className="mt-1.5 max-h-48 overflow-y-auto bg-zinc-950 border border-zinc-800 rounded-xl divide-y divide-zinc-800/80 shadow-xl">
                  {ALL_NATIONAL_TEAMS.filter((c) => c.toLowerCase().includes((countryQuery || "").trim().toLowerCase())).map((country) => (
                    <button key={country} type="button" onClick={() => { setCountryQuery(country); setTeamName(country); setLeagueOrConfed(getConfederationForCountry(country)); setShowCountryList(false); }} className="w-full text-left px-3.5 py-2 text-sm text-zinc-200 hover:bg-emerald-500/15 hover:text-emerald-300 flex items-center justify-between">
                      <span>{country}</span>
                      <span className="text-[11px] text-zinc-500">{getConfederationForCountry(country)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Rarity *</span>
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
              <span className="block text-sm text-zinc-300 mb-1">Condition *</span>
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
          <div className="bg-zinc-950/80 border border-zinc-800 rounded-xl p-3 space-y-2.5">
            <p className="text-xs font-semibold text-zinc-300">Numbered &amp; Graded Details (Optional)</p>
            <div>
              <span className="block text-[11px] text-zinc-400 mb-1">Serial Number (e.g. 07/25, 1/1)</span>
              <input
                type="text"
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="e.g. 07/25"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="block text-[11px] text-zinc-400 mb-1">Grader</span>
                <select
                  value={gradingCompany}
                  onChange={(e) => setGradingCompany(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-2 text-sm text-white"
                >
                  <option value="">Raw / None</option>
                  <option value="PSA">PSA</option>
                  <option value="BGS">BGS</option>
                  <option value="SGC">SGC</option>
                  <option value="CGC">CGC</option>
                </select>
              </div>
              <div>
                <span className="block text-[11px] text-zinc-400 mb-1">Grade</span>
                <input
                  type="text"
                  value={gradeValue}
                  onChange={(e) => setGradeValue(e.target.value)}
                  placeholder="e.g. 10"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-sm text-white"
                />
              </div>
              <div>
                <span className="block text-[11px] text-zinc-400 mb-1">Cert #</span>
                <input
                  type="text"
                  value={certNumber}
                  onChange={(e) => setCertNumber(e.target.value)}
                  placeholder="84920194"
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-lg px-2.5 py-2 text-sm text-white"
                />
              </div>
            </div>
          </div>
            <div>
              <span className="block text-sm text-zinc-300 mb-1">Price (BND $) *</span>
              <input
                type="number"
                step="0.50"
                min="0"
                required
                placeholder="15.00"
                value={priceBnd}
                onChange={(e) => setPriceBnd(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>
                <div><label className="block text-xs text-zinc-400 mb-1">Copies Available</label><input type="number" min="1" step="1" required value={quantity} onChange={(e) => setQuantity(e.target.value)} onBlur={() => { if (!quantity || Number(quantity) < 1) setQuantity('1'); }} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white" /></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"><div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3 space-y-2.5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-zinc-200">Front Photo *</span>{frontFile && <span className="text-[11px] font-semibold text-emerald-400">Framed & Ready</span>}</div>{frontFile && <div className="relative w-32 aspect-[5/7] mx-auto rounded-xl overflow-hidden border border-emerald-500/50 bg-zinc-900"><img src={URL.createObjectURL(frontFile)} alt="Front preview" className="w-full h-full object-cover" /></div>}<div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setScanTarget('front')} className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs py-2 rounded-xl transition">{frontFile ? "Re-scan / Crop" : "Scan Card"}</button><label className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-xs py-2 rounded-xl text-center cursor-pointer transition">Upload Photo<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setFrontFile(f); setScanTarget('front'); } }} className="hidden" /></label></div></div><div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-3 space-y-2.5"><div className="flex items-center justify-between"><span className="text-xs font-semibold text-zinc-200">Back Photo (Optional)</span>{backFile && <span className="text-[11px] font-semibold text-emerald-400">Framed & Ready</span>}</div>{backFile && <div className="relative w-32 aspect-[5/7] mx-auto rounded-xl overflow-hidden border border-emerald-500/50 bg-zinc-900"><img src={URL.createObjectURL(backFile)} alt="Back preview" className="w-full h-full object-cover" /></div>}<div className="grid grid-cols-2 gap-2"><button type="button" onClick={() => setScanTarget('back')} className="bg-zinc-800 hover:bg-zinc-700 text-emerald-400 font-bold text-xs py-2 rounded-xl transition">{backFile ? "Re-scan / Crop" : "Scan Back"}</button><label className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-semibold text-xs py-2 rounded-xl text-center cursor-pointer transition">Upload Photo<input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) { setBackFile(f); setScanTarget('back'); } }} className="hidden" /></label></div></div></div><button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-3 rounded-xl transition disabled:opacity-50 mt-4"
          >
            {loading ? 'Compressing & Uploading...' : 'Publish Card Listing'}
          </button>
        </form>{scanTarget && <CardScannerModal isSlab={rarity === 'Graded' || Boolean(gradingCompany)} title={scanTarget === 'front' ? 'Scan / Crop Front Card' : 'Scan / Crop Back Card'} initialFile={scanTarget === 'front' ? frontFile : backFile} onConfirm={(f) => { if (scanTarget === 'front') { setFrontFile(f); } else { setBackFile(f); } }} onClose={() => setScanTarget(null)} />}
      </div>
    </div>
  );
}
