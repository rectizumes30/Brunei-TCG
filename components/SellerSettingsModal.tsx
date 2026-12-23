'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { BRUNEI_BANKS, BRUNEI_MEETUP_AREAS } from '@/data/footballData';

export function SellerSettingsModal({
  userId,
  onClose,
  onSaved,
}: {
  userId: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('673');
  const [bank, setBank] = useState<string>(BRUNEI_BANKS[0]);
  const [meetupArea, setMeetupArea] = useState<string>(BRUNEI_MEETUP_AREAS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [instagram, setInstagram] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
      .then(({ data }) => {
        if (data) {
          setUsername(data.username || '');
          setWhatsapp(data.whatsapp_number || '673');
          setBank(data.preferred_bank || BRUNEI_BANKS[0]);
          setInstagram(data.instagram || '');

          const savedArea: string = data.meetup_area || BRUNEI_MEETUP_AREAS[0];
          const [baseArea, ...rest] = savedArea.split(' — ');
          if ((BRUNEI_MEETUP_AREAS as readonly string[]).includes(baseArea)) {
            setMeetupArea(baseArea);
            setCustomLocation(rest.join(' — '));
          } else {
            setMeetupArea(BRUNEI_MEETUP_AREAS[0]);
            setCustomLocation(savedArea);
          }
        }
        setLoading(false);
      });
  }, [userId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const trimmedCustom = customLocation.trim();
    const finalArea = trimmedCustom ? `${meetupArea} — ${trimmedCustom}` : meetupArea;

    await supabase
      .from('profiles')
      .update({
        username: username.trim(),
        whatsapp_number: whatsapp.replace(/\D/g, ''),
        preferred_bank: bank,
        meetup_area: finalArea,
        instagram: instagram.replace('@', '').trim() || null,
      })
      .eq('id', userId);
    setSaving(false);
    onSaved();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold">Seller Shop Settings</h3>
          <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {loading ? (
          <p className="text-sm text-zinc-400 py-8 text-center">Loading shop profile...</p>
        ) : (
          <form onSubmit={handleSave} className="space-y-3.5">
            <div>
              <span className="block text-xs text-zinc-400 mb-1">Shop / Collector Name *</span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Brunei WhatsApp Number *</span>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Accepted Payment Methods</span>
              <select
                value={bank}
                onChange={(e) => setBank(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              >
                {BRUNEI_BANKS.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Preferred Meetup / Drop-off Option</span>
              <select
                value={meetupArea}
                onChange={(e) => setMeetupArea(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              >
                {BRUNEI_MEETUP_AREAS.map((area) => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">
                Exact Drop-off / Meetup Spot (Optional)
              </span>
              <input
                type="text"
                placeholder="e.g. Cube Box #14 Kiulap / The Mall Gadong"
                value={customLocation}
                onChange={(e) => setCustomLocation(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">Instagram Handle (Optional)</span>
              <input
                type="text"
                placeholder="e.g. pepemon.bn"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Shop Settings'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
