import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, X, Plus, Save, Camera } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { GENRES, GENRE_TRANSLATIONS } from '@/lib/translations';

export default function ProfilePage() {
  const { user, profile, refreshProfile } = useAuth();
  const { lang, T } = useLang();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [preferredGenres, setPreferredGenres] = useState<string[]>([]);
  const [preferredAuthors, setPreferredAuthors] = useState<string[]>([]);
  const [authorInput, setAuthorInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (profile) {
      setUsername(profile.username ?? '');
      setBio(profile.bio ?? '');
      setAvatarUrl(profile.avatar_url ?? '');
      setPreferredGenres(profile.preferred_genres ?? []);
      setPreferredAuthors(profile.preferred_authors ?? []);
    }
  }, [user, profile, navigate]);

  const toggleGenre = (g: string) => {
    setPreferredGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const addAuthor = () => {
    const a = authorInput.trim();
    if (a && !preferredAuthors.includes(a)) {
      setPreferredAuthors(prev => [...prev, a]);
    }
    setAuthorInput('');
  };

  const handleAuthorKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') { e.preventDefault(); addAuthor(); }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    setError('');

    const { error: err } = await supabase
      .from('profiles')
      .update({
        username: username.trim(),
        bio: bio.trim() || null,
        avatar_url: avatarUrl.trim() || null,
        preferred_genres: preferredGenres,
        preferred_authors: preferredAuthors,
      })
      .eq('id', user.id);

    if (err) {
      setError(err.message);
    } else {
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  if (!user || !profile) return <div className="animate-pulse h-64 bg-stone-200 rounded-2xl" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">{T.myProfile}</h1>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Avatar + name */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-2xl bg-amber-100 overflow-hidden flex items-center justify-center flex-shrink-0 border-2 border-amber-200">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full object-cover" onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
                ) : (
                  <User size={32} className="text-amber-600" />
                )}
              </div>
              <div className="absolute -bottom-1 -right-1 bg-amber-700 rounded-full p-1">
                <Camera size={12} className="text-white" />
              </div>
            </div>
            <div className="flex-1">
              <p className="text-xs text-stone-400 mb-1">{T.photoUrl}</p>
              <input
                value={avatarUrl}
                onChange={e => setAvatarUrl(e.target.value)}
                type="url"
                placeholder="https://..."
                className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">{T.username} *</label>
            <input
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
              minLength={3}
              maxLength={30}
              className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">{T.bio}</label>
            <textarea
              value={bio}
              onChange={e => setBio(e.target.value)}
              rows={3}
              maxLength={300}
              placeholder="Amant dels llibres de ciència-ficció..."
              className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            />
          </div>
        </div>

        {/* Preferences */}
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
          <h2 className="font-semibold text-stone-900">{T.recommendations}</h2>

          {/* Preferred genres */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">{T.preferredGenres}</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggleGenre(g)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors
                    ${preferredGenres.includes(g)
                      ? 'bg-amber-700 text-white border-amber-700'
                      : 'border-stone-200 text-stone-600 hover:border-amber-300'}`}
                >
                  {GENRE_TRANSLATIONS[lang][g]}
                </button>
              ))}
            </div>
          </div>

          {/* Preferred authors */}
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">{T.preferredAuthors}</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {preferredAuthors.map(a => (
                <span key={a} className="flex items-center gap-1.5 bg-stone-100 text-stone-700 text-xs px-2.5 py-1 rounded-full">
                  {a}
                  <button type="button" onClick={() => setPreferredAuthors(prev => prev.filter(x => x !== a))}>
                    <X size={12} className="text-stone-400 hover:text-red-500 transition-colors" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={authorInput}
                onChange={e => setAuthorInput(e.target.value)}
                onKeyDown={handleAuthorKeyDown}
                placeholder={T.enterAuthor}
                className="flex-1 px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                type="button"
                onClick={addAuthor}
                disabled={!authorInput.trim()}
                className="bg-stone-800 hover:bg-stone-900 text-white px-3 py-2 rounded-lg transition-colors disabled:opacity-40"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">{error}</p>
        )}

        <button
          type="submit"
          disabled={saving}
          className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-colors
            ${saved
              ? 'bg-green-600 text-white'
              : 'bg-amber-700 hover:bg-amber-800 text-white disabled:opacity-60'}`}
        >
          {saving ? T.saving : saved ? '✓ ' + T.saveChanges : <><Save size={16} /> {T.saveChanges}</>}
        </button>
      </form>
    </div>
  );
}
