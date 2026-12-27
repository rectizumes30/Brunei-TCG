'use client';

import { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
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
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleChangePassword = async () => {
    setPwMsg(null);
    if (newPassword.length < 6) { setPwMsg({ type: 'err', text: 'Password must be at least 6 characters.' }); return; }
    if (newPassword !== confirmPassword) { setPwMsg({ type: 'err', text: 'Passwords do not match.' }); return; }
    setPwSaving(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setPwSaving(false);
    if (error) { setPwMsg({ type: 'err', text: error.message }); } else { setNewPassword(''); setConfirmPassword(''); setPwMsg({ type: 'ok', text: 'Password updated successfully!' }); }
  };
  const [username, setUsername] = useState('');
  const [whatsapp, setWhatsapp] = useState('673');
  const [bank, setBank] = useState<string>(BRUNEI_BANKS[0]);
  const [selectedMethods, setSelectedMethods] = useState<string[]>(['Cube Drop-off']);
  const [extraNotes, setExtraNotes] = useState('');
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

          const savedArea: string = data.meetup_area || 'Cube Drop-off';
          const [methodsPart, ...rest] = savedArea.split(' — ');
          setExtraNotes(rest.join(' — '));

          const matched = (BRUNEI_MEETUP_AREAS as readonly string[]).filter((m) =>
            methodsPart.includes(m)
          );
          setSelectedMethods(matched.length > 0 ? matched : ['Cube Drop-off']);
        }
        setLoading(false);
      });
  }, [userId]);

  const toggleMethod = (method: string) => {
    setSelectedMethods((prev) =>
      prev.includes(method)
        ? prev.length > 1
          ? prev.filter((m) => m !== method)
          : prev
        : [...prev, method]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const methodsText = selectedMethods.join(' + ');
    const trimmedNotes = extraNotes.trim();
    const finalArea = trimmedNotes ? `${methodsText} — ${trimmedNotes}` : methodsText;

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
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full p-5 max-h-[90vh] overflow-y-auto">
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
              <span className="block text-xs text-zinc-400 mb-1.5">
                Handover Methods (Tap to select 1 or more)
              </span>
              <div className="grid grid-cols-3 gap-2">
                {BRUNEI_MEETUP_AREAS.map((method) => {
                  const active = selectedMethods.includes(method);
                  return (
                    <button
                      key={method}
                      type="button"
                      onClick={() => toggleMethod(method)}
                      className={`flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium border transition ${
                        active
                          ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                      <span>{method}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-xs text-zinc-400 mb-1">
                Extra Notes (Where to meet, Cube Box #, Delivery fee, etc.)
              </span>
              <input
                type="text"
                placeholder="e.g. Cube Box #14 Kiulap / Meetup Gadong / Delivery $3"
                value={extraNotes}
                onChange={(e) => setExtraNotes(e.target.value)}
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
          <div className="mt-5 pt-5 border-t border-zinc-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Change Password</h3>
                <button type="button" onClick={() => setShowPw(!showPw)} className="text-xs text-emerald-400 hover:underline">{showPw ? 'Hide' : 'Show'}</button>
              </div>
              <input type={showPw ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 6 chars)" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
              <input type={showPw ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white" />
              {pwMsg && <p className={pwMsg.type === 'ok' ? 'text-xs text-emerald-400' : 'text-xs text-red-400'}>{pwMsg.text}</p>}
              <button type="button" disabled={pwSaving} onClick={handleChangePassword} className="w-full py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-white font-semibold text-xs sm:text-sm transition disabled:opacity-50">{pwSaving ? 'Updating Password...' : 'Update Password'}</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
