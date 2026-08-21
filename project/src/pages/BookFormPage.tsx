import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, X, Plus } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { GENRES, GENRE_TRANSLATIONS } from '@/lib/translations';

const CONDITIONS_LIST = ['new', 'good', 'fair', 'poor'] as const;
const BOOK_LANGUAGES = [
  { code: 'ca', label: 'Català' },
  { code: 'es', label: 'Español' },
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
  { code: 'other', label: 'Other' },
];

export default function BookFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const { user } = useAuth();
  const { lang, T } = useLang();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [genres, setGenres] = useState<string[]>([]);
  const [condition, setCondition] = useState<'new' | 'good' | 'fair' | 'poor'>('good');
  const [imageUrl, setImageUrl] = useState('');
  const [bookLanguage, setBookLanguage] = useState('ca');
  const [loading, setLoading] = useState(false);
  const [loadingBook, setLoadingBook] = useState(isEdit);

  useEffect(() => {
    if (!user) { navigate('/auth'); return; }
    if (!isEdit) return;
    (async () => {
      const { data } = await supabase.from('books').select('*').eq('id', id).eq('user_id', user.id).maybeSingle();
      if (!data) { navigate('/my-books'); return; }
      const b = data as Book;
      setTitle(b.title);
      setAuthor(b.author);
      setDescription(b.description ?? '');
      setGenres(b.genres ?? []);
      setCondition(b.condition);
      setImageUrl(b.image_url ?? '');
      setBookLanguage(b.language);
      setLoadingBook(false);
    })();
  }, [user, id, isEdit, navigate]);

  const toggleGenre = (g: string) => {
    setGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);

    const payload = {
      title: title.trim(),
      author: author.trim(),
      description: description.trim() || null,
      genres,
      condition,
      image_url: imageUrl.trim() || null,
      language: bookLanguage,
    };

    if (isEdit) {
      const { error } = await supabase.from('books').update(payload).eq('id', id).eq('user_id', user.id);
      if (!error) navigate(`/books/${id}`);
    } else {
      const { data, error } = await supabase.from('books').insert(payload).select('id').single();
      if (!error && data) navigate(`/books/${data.id}`);
    }
    setLoading(false);
  };

  const conditionLabels: Record<string, string> = {
    ca: { new: 'Nou', good: 'Bo', fair: 'Regular', poor: 'Deteriorat' }[lang === 'ca' ? 'new' : 'x'] ?? '',
    es: 'Nuevo',
    en: 'New',
  };
  const getCondLabel = (c: string): string => {
    const map: Record<string, Record<string, string>> = {
      ca: { new: 'Nou', good: 'Bo', fair: 'Regular', poor: 'Deteriorat' },
      es: { new: 'Nuevo', good: 'Bueno', fair: 'Regular', poor: 'Deteriorado' },
      en: { new: 'New', good: 'Good', fair: 'Fair', poor: 'Poor' },
    };
    return map[lang]?.[c] ?? c;
  };

  if (loadingBook) return <div className="animate-pulse h-64 bg-stone-200 rounded-2xl" />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={() => navigate(-1)} className="text-stone-500 hover:text-stone-900 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-bold text-stone-900">
          {isEdit ? T.editBook : T.addBook}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200 p-6 space-y-5">
        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">{T.title} *</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
            maxLength={200}
            placeholder="El nom de la rosa..."
            className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        {/* Author */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">{T.author} *</label>
          <input
            value={author}
            onChange={e => setAuthor(e.target.value)}
            required
            maxLength={200}
            placeholder="Umberto Eco..."
            className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">{T.description}</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Breu descripció del llibre..."
            className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
          />
        </div>

        {/* Cover image URL */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-1">{T.coverImageUrl}</label>
          <input
            value={imageUrl}
            onChange={e => setImageUrl(e.target.value)}
            type="url"
            placeholder="https://..."
            className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {imageUrl && (
            <div className="mt-2 relative w-24">
              <img src={imageUrl} alt="" className="w-24 h-32 object-cover rounded-lg border border-stone-200" onError={e => (e.target as HTMLImageElement).style.display = 'none'} />
              <button type="button" onClick={() => setImageUrl('')} className="absolute -top-1.5 -right-1.5 bg-stone-800 text-white rounded-full p-0.5 hover:bg-stone-600">
                <X size={10} />
              </button>
            </div>
          )}
        </div>

        {/* Genres */}
        <div>
          <label className="block text-sm font-medium text-stone-700 mb-2">{T.genre}</label>
          <div className="flex flex-wrap gap-2">
            {GENRES.map(g => (
              <button
                key={g}
                type="button"
                onClick={() => toggleGenre(g)}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors
                  ${genres.includes(g)
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'border-stone-200 text-stone-600 hover:border-amber-300 hover:text-amber-800'}`}
              >
                {GENRE_TRANSLATIONS[lang][g]}
              </button>
            ))}
          </div>
        </div>

        {/* Condition + Language row */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">{T.conditionLabel} *</label>
            <select
              value={condition}
              onChange={e => setCondition(e.target.value as typeof condition)}
              className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {CONDITIONS_LIST.map(c => (
                <option key={c} value={c}>{getCondLabel(c)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">{T.bookLanguage}</label>
            <select
              value={bookLanguage}
              onChange={e => setBookLanguage(e.target.value)}
              className="w-full px-3 py-2.5 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              {BOOK_LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-700 hover:bg-amber-800 text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {loading
            ? (isEdit ? T.saving : T.publishing)
            : (<><Plus size={18} /> {isEdit ? T.saveChanges : T.publishBook}</>)
          }
        </button>
      </form>
    </div>
  );
}
