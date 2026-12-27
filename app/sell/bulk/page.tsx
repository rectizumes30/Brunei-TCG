'use client';
import { CardScannerModal } from '@/components/CardScannerModal';
import { compressCardImage } from '@/lib/compressImage';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Upload, Trash2, Layers } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  CARD_BRANDS,
  CARD_RARITIES,
  CARD_CONDITIONS,
  CLUB_LEAGUES, ALL_CLUB_TEAMS, ALL_NATIONAL_TEAMS,
  INTERNATIONAL_CONFEDS,
} from '@/data/footballData';

interface BulkRow {
  id: string;
  file: File;
  preview: string;
  title: string;
  playerName: string; brand: string; customBrand?: string; setName: string; condition: string;
  teamName: string;
  rarity: string;
  quantity?: string;
  serial_number?: string;
  grading_company?: string;
  grade_value?: string;
  cert_number?: string;
  priceBnd: string;
}

export default function BulkSellPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);

  // Shared Box / Rip Defaults
  const [brand, setBrand] = useState<string>(CARD_BRANDS[0]);
  const [setName, setSetName] = useState('');
  const [category, setCategory] = useState<'Club' | 'International'>('Club');
  const [leagueOrConfed, setLeagueOrConfed] = useState<string>(Object.keys(CLUB_LEAGUES)[0]);
  const [defaultTeam, setDefaultTeam] = useState<string>(CLUB_LEAGUES['Premier League'][0]);
  const [defaultCondition, setDefaultCondition] = useState<string>(CARD_CONDITIONS[0]);
  const [defaultRarity, setDefaultRarity] = useState<string>(CARD_RARITIES[0]);

  const [rows, setRows] = useState<BulkRow[]>([]); const [zoomedImg, setZoomedImg] = useState<string | null>(null); const [activeTeamRow, setActiveTeamRow] = useState<string | null>(null);
  const [cropRowId, setCropRowId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState('');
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

  const leagueOptions =
    category === 'Club' ? Object.keys(CLUB_LEAGUES) : Object.keys(INTERNATIONAL_CONFEDS);

  const teamOptions =
    category === 'Club'
      ? CLUB_LEAGUES[leagueOrConfed] || []
      : INTERNATIONAL_CONFEDS[leagueOrConfed] || [];

  const handleCategoryChange = (newCat: 'Club' | 'International') => {
    setCategory(newCat);
    const firstLeague =
      newCat === 'Club' ? Object.keys(CLUB_LEAGUES)[0] : Object.keys(INTERNATIONAL_CONFEDS)[0];
    setLeagueOrConfed(firstLeague);
    const firstTeam =
      newCat === 'Club' ? CLUB_LEAGUES[firstLeague][0] : INTERNATIONAL_CONFEDS[firstLeague][0];
    setDefaultTeam(firstTeam);
  };

  const handleLeagueChange = (newLeague: string) => {
    setLeagueOrConfed(newLeague);
    const teams =
      category === 'Club' ? CLUB_LEAGUES[newLeague] : INTERNATIONAL_CONFEDS[newLeague];
    setDefaultTeam(teams?.[0] || '');
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, Math.max(0, 20 - rows.length));
    if (files.length === 0) return;

    const newRows: BulkRow[] = files.slice(0, 20).map((file, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      file,
      preview: URL.createObjectURL(file),
      title: '',
      playerName: '', brand, setName, condition: CARD_CONDITIONS[0],
      teamName: defaultTeam,
      rarity: defaultRarity,
      priceBnd: '',
    }));

    setRows((prev) => [...prev, ...newRows]);
    e.target.value = '';
  };

  const updateRow = (id: string, field: keyof BulkRow, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)));
  };

  const removeRow = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const handlePublishAll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || rows.length === 0) return;

    setUploading(true);
    setError('');

    try {
      const recordsToInsert = [];

      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        setProgress(`Uploading card ${i + 1} of ${rows.length}...`);

        const compressed = await compressCardImage(row.file);
        const ext = compressed.name.split('.').pop() || 'jpg';
        const path = `${userId}/${Date.now()}-bulk-${i}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('card-images')
          .upload(path, compressed);

        if (uploadErr) throw uploadErr;

        const { data: urlData } = supabase.storage.from('card-images').getPublicUrl(path);
        const cleanTitle = row.title.trim() || `${row.playerName.trim()} — ${brand} ${setName.trim() || row.rarity}`.trim();

        recordsToInsert.push({
          seller_id: userId,
          title: cleanTitle,
          player_name: row.playerName.trim() || cleanTitle,
          brand,
          set_name: setName.trim() || null,
          category,
          league_or_confed: leagueOrConfed,
          team_name: row.teamName || defaultTeam,
          rarity: row.rarity,
          condition: row.condition,
          price_bnd: parseFloat(row.priceBnd),
          front_img_url: urlData.publicUrl,
          back_img_url: null,
          status: 'Available',
        });
      }

      setProgress('Saving all cards to marketplace...');
      const { error: insertErr } = await supabase.from('cards').insert(recordsToInsert);
      if (insertErr) throw insertErr;

      router.push('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to bulk upload cards.');
      setUploading(false);
      setProgress('');
    }
  };
  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4 pb-20">
      <div className="max-w-3xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to My Shop
          </Link>
          <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
            <Layers className="w-3.5 h-3.5" /> Up to 20 cards per batch
          </span>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-emerald-400">Bulk Card Uploader (Max 20)</h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Pick 1 to 20 card photos at once below, then customize each card individually (player, set, brand, team, rarity & price). The fields below are optional starter defaults.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <span className="block text-xs text-zinc-400 mb-1">Brand</span>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
              >
                {CARD_BRANDS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Set Name (Optional)</span>
              <input
                type="text"
                placeholder="e.g. Topps Chrome 24/25"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Default Condition</span>
              <select
                value={defaultCondition}
                onChange={(e) => setDefaultCondition(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
              >
                {CARD_CONDITIONS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Category</span>
              <select
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as 'Club' | 'International')}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
              >
                <option value="Club">Club Team</option>
                <option value="International">International</option>
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">League / Confed</span>
              <select
                value={leagueOrConfed}
                onChange={(e) => handleLeagueChange(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
              >
                {leagueOptions.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Default Team</span>
              <input type="text" value={defaultTeam} onFocus={() => setActiveTeamRow('default')} onBlur={() => setTimeout(() => setActiveTeamRow(null), 180)} onChange={(e) => { setDefaultTeam(e.target.value); setActiveTeamRow('default'); }} placeholder="Type club or country (e.g. Hull City, Brazil)..." className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-white outline-none" />
                {activeTeamRow === 'default' && defaultTeam.trim().length > 0 && (() => { const pool = category === 'Club' ? ALL_CLUB_TEAMS : ALL_NATIONAL_TEAMS; const matches = pool.filter((t) => t.toLowerCase().includes(defaultTeam.trim().toLowerCase()) && t.toLowerCase() !== defaultTeam.trim().toLowerCase()).slice(0, 6); return matches.length > 0 ? (<div className="mt-1 max-h-36 overflow-y-auto bg-zinc-950 border border-zinc-700 rounded-lg divide-y divide-zinc-800 shadow-xl">{matches.map((t) => (<button key={t} type="button" onMouseDown={() => { setDefaultTeam(t); setActiveTeamRow(null); }} className="w-full text-left px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-emerald-500/20 hover:text-emerald-300">{t}</button>))}</div>) : null; })()}
            </div>
          </div>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500 rounded-xl p-5 cursor-pointer transition">
            <Upload className="w-6 h-6 text-emerald-400 mb-1.5" />
            <span className="text-sm font-semibold text-emerald-400">
              Select Multiple Card Photos (Fronts)
            </span>
            <span className="text-xs text-zinc-400 mt-0.5">
              Tap to pick 2–20 photos at once from your iPad library
            </span>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelected}
              className="hidden"
            />
          </label>
        </div>

        {error && (
          <div className="bg-red-950/50 border border-red-800 text-red-300 text-sm p-3 rounded-xl">
            {error}
          </div>
        )}

        {rows.length > 0 && (
          <form onSubmit={handlePublishAll} className="space-y-3">
            {rows.map((row, index) => (
              <div
                key={row.id}
                className="bg-zinc-900 border border-zinc-800 rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3 items-stretch sm:items-start"
              >
                <img
                  onClick={() => setZoomedImg(row.preview)} title="Tap to enlarge" style={{ cursor: "zoom-in" }} src={row.preview}
                  alt={`Card ${index + 1}`}
                  className="w-20 h-28 object-cover rounded-lg bg-zinc-950 shrink-0 border border-zinc-800"
                />
                  <button type="button" onClick={() => setCropRowId(row.id)} className="mt-1.5 px-3 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition">Scan / Crop</button>

                <div className="w-full min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="sm:col-span-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-zinc-400">Card #{index + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="text-zinc-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <input
                    type="text"
                    
                    placeholder="Card Title (Optional — auto-fills if blank)"
                    value={row.title}
                    onChange={(e) => updateRow(row.id, 'title', e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
                  />

                  <input
                    type="text"
                    placeholder="Player Name (optional if in title)"
                    value={row.playerName}
                    onChange={(e) => updateRow(row.id, 'playerName', e.target.value)}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
                  /><select value={row.brand} onChange={(e) => updateRow(row.id, 'brand', e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-xs">{CARD_BRANDS.map((b) => (<option key={b} value={b}>{b}</option>))}</select>{row.brand === 'Other' && (<input type="text" placeholder="Type brand (or leave as Other)" value={row.customBrand || ''} onChange={(e) => updateRow(row.id, 'customBrand', e.target.value)} className="bg-zinc-950 border border-emerald-500/40 rounded-lg px-2.5 py-2 text-xs" />)}<input type="text" placeholder="Set (e.g. Chrome 24/25)" value={row.setName} onChange={(e) => updateRow(row.id, 'setName', e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs" /><select value={row.condition} onChange={(e) => updateRow(row.id, 'condition', e.target.value)} className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-xs">{CARD_CONDITIONS.map((c) => (<option key={c} value={c}>{c}</option>))}</select>

                  <input type="text" value={row.teamName} onFocus={() => setActiveTeamRow(row.id)} onBlur={() => setTimeout(() => setActiveTeamRow(null), 180)} onChange={(e) => { updateRow(row.id, 'teamName', e.target.value); setActiveTeamRow(row.id); }} placeholder="Type club or country..." required className="w-full bg-zinc-950 border border-zinc-800 focus:border-emerald-500 rounded-lg px-2.5 py-2 text-xs sm:text-sm text-white outline-none" />
                  {activeTeamRow === row.id && row.teamName.trim().length > 0 && (() => { const pool = category === 'Club' ? ALL_CLUB_TEAMS : ALL_NATIONAL_TEAMS; const matches = pool.filter((t) => t.toLowerCase().includes(row.teamName.trim().toLowerCase()) && t.toLowerCase() !== row.teamName.trim().toLowerCase()).slice(0, 6); return matches.length > 0 ? (<div className="mt-1 max-h-36 overflow-y-auto bg-zinc-950 border border-zinc-700 rounded-lg divide-y divide-zinc-800 shadow-xl">{matches.map((t) => (<button key={t} type="button" onMouseDown={() => { updateRow(row.id, 'teamName', t); setActiveTeamRow(null); }} className="w-full text-left px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-emerald-500/20 hover:text-emerald-300">{t}</button>))}</div>) : null; })()}

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={row.rarity}
                      onChange={(e) => updateRow(row.id, 'rarity', e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-2 text-xs"
                    >
                      {CARD_RARITIES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>

                    <input
                      type="number"
                      step="0.50"
                      min="0"
                      required
                      placeholder="BND $ *"
                      value={row.priceBnd}
                      onChange={(e) => updateRow(row.id, 'priceBnd', e.target.value)}
                      className="bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-2 text-xs sm:text-sm"
                    />
                  </div>
                <div className="flex items-center gap-2"><span className="text-[11px] text-zinc-400 shrink-0">Copies:</span><input type="number" min="1" step="1" placeholder="1" value={row.quantity ?? "1"} onChange={(e) => updateRow(row.id, "quantity", e.target.value)} className="w-20 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white" /></div>
                {row.rarity === "Numbered" && (
                  <input type="text" placeholder="Serial Number (e.g. 07/25, 1/1)" value={row.serial_number || ""} onChange={(e) => updateRow(row.id, "serial_number", e.target.value)} className="w-full bg-zinc-950 border border-amber-500/40 rounded-lg px-2.5 py-2 text-xs text-white" />
                )}
                {row.rarity === "Graded" && (
                  <div className="grid grid-cols-3 gap-1.5 bg-zinc-950/80 border border-sky-500/30 rounded-lg p-2">
                    <select value={row.grading_company || "PSA"} onChange={(e) => updateRow(row.id, "grading_company", e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-md px-1.5 py-1.5 text-xs text-white">
                      <option value="PSA">PSA</option>
                      <option value="BGS">BGS</option>
                      <option value="SGC">SGC</option>
                      <option value="CGC">CGC</option>
                    </select>
                    <input type="text" placeholder="Grade (10)" value={row.grade_value || ""} onChange={(e) => updateRow(row.id, "grade_value", e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-xs text-white" />
                    <input type="text" placeholder="Cert #" value={row.cert_number || ""} onChange={(e) => updateRow(row.id, "cert_number", e.target.value)} className="bg-zinc-900 border border-zinc-800 rounded-md px-2 py-1.5 text-xs text-white" />
                  </div>
                )}
                </div>
              </div>
            ))}

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-3.5 rounded-xl text-sm transition disabled:opacity-50"
            >
              {uploading ? progress : `Publish All ${rows.length} Cards`}
            </button>
          {cropRowId && (() => { const r = rows.find((x) => x.id === cropRowId); return r ? <CardScannerModal isSlab={r.rarity === 'Graded'} title="Frame Card Photo" initialFile={r.file} onConfirm={(f) => setRows((prev) => prev.map((x) => x.id === r.id ? { ...x, file: f, preview: URL.createObjectURL(f) } : x))} onClose={() => setCropRowId(null)} /> : null; })()}</form>
        )}
      </div>{zoomedImg && (<div onClick={() => setZoomedImg(null)} className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 cursor-zoom-out"><img src={zoomedImg} alt="Card preview" className="max-h-[82vh] max-w-full rounded-2xl border border-zinc-700 object-contain" /><span className="mt-3 text-xs text-zinc-400">Tap anywhere to close</span></div>)}</div>);
}
