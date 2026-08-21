import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { useLang } from '@/contexts/LanguageContext';
import { GENRES, GENRE_TRANSLATIONS, CONDITIONS } from '@/lib/translations';
import BookCard from '@/components/BookCard';

export default function BooksPage() {
  const { lang, T } = useLang();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterGenre, setFilterGenre] = useState('');
  const [filterCondition, setFilterCondition] = useState('');
  const [filterAuthor, setFilterAuthor] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      let query = supabase
        .from('books')
        .select('*, profiles(id, username, avatar_url)')
        .eq('available', true)
        .order('created_at', { ascending: false });

      if (filterGenre) query = query.contains('genres', [filterGenre]);
      if (filterCondition) query = query.eq('condition', filterCondition);

      const { data } = await query;
      setBooks((data as Book[]) ?? []);
      setLoading(false);
    })();
  }, [filterGenre, filterCondition]);

  const filtered = books.filter(b => {
    const term = search.toLowerCase();
    const matchSearch = !term || b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term);
    const matchAuthor = !filterAuthor || b.author.toLowerCase().includes(filterAuthor.toLowerCase());
    return matchSearch && matchAuthor;
  });

  const hasFilters = search || filterGenre || filterCondition || filterAuthor;

  const clearFilters = () => {
    setSearch('');
    setFilterGenre('');
    setFilterCondition('');
    setFilterAuthor('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">{T.browse}</h1>
        <span className="text-sm text-stone-500">{filtered.length} {T.bookCount}</span>
      </div>

      {/* Search + filter bar */}
      <div className="space-y-3">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={T.searchPlaceholder}
              className="w-full pl-9 pr-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent bg-white"
            />
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-colors
              ${showFilters || (filterGenre || filterCondition || filterAuthor)
                ? 'bg-amber-700 text-white border-amber-700'
                : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50'}`}
          >
            <SlidersHorizontal size={16} />
            {T.filters}
          </button>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 px-3 py-2.5 rounded-xl border border-stone-200 bg-white text-sm text-stone-500 hover:bg-stone-50"
            >
              <X size={14} />
            </button>
          )}
        </div>

        {showFilters && (
          <div className="bg-white border border-stone-200 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{T.genre}</label>
              <select
                value={filterGenre}
                onChange={e => setFilterGenre(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="">{T.allGenres}</option>
                {GENRES.map(g => (
                  <option key={g} value={g}>{GENRE_TRANSLATIONS[lang][g]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{T.conditionLabel}</label>
              <select
                value={filterCondition}
                onChange={e => setFilterCondition(e.target.value)}
                className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              >
                <option value="">{T.allConditions}</option>
                {Object.entries(CONDITIONS[lang]).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1.5">{T.author}</label>
              <input
                value={filterAuthor}
                onChange={e => setFilterAuthor(e.target.value)}
                placeholder={T.author + '...'}
                className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>
          </div>
        )}
      </div>

      {/* Books grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-stone-200 animate-pulse">
              <div className="aspect-[3/4] bg-stone-200 rounded-t-xl" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-stone-200 rounded w-3/4" />
                <div className="h-3 bg-stone-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <Search size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">{T.noResults}</p>
          {hasFilters && (
            <button onClick={clearFilters} className="mt-3 text-sm text-amber-700 hover:underline">{T.filters} — {T.cancel}</button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map(b => <BookCard key={b.id} book={b} />)}
        </div>
      )}
    </div>
  );
}
