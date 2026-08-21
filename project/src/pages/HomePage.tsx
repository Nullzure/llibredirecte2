import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Users, RefreshCw } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import BookCard from '@/components/BookCard';

function scoreBook(book: Book, preferredGenres: string[], preferredAuthors: string[]): number {
  let score = 0;
  const authorLower = book.author.toLowerCase();
  for (const g of preferredGenres) {
    if (book.genres.includes(g)) score += 2;
  }
  for (const a of preferredAuthors) {
    if (authorLower.includes(a.toLowerCase())) score += 3;
  }
  return score;
}

export default function HomePage() {
  const { user, profile } = useAuth();
  const { T } = useLang();
  const [recommended, setRecommended] = useState<Book[]>([]);
  const [recent, setRecent] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase
        .from('books')
        .select('*, profiles(id, username, avatar_url)')
        .eq('available', true)
        .order('created_at', { ascending: false })
        .limit(50);

      const books = (data as Book[]) ?? [];
      setRecent(books.slice(0, 8));

      if (profile && (profile.preferred_genres.length > 0 || profile.preferred_authors.length > 0)) {
        const scored = books
          .map(b => ({ book: b, score: scoreBook(b, profile.preferred_genres, profile.preferred_authors) }))
          .filter(x => x.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 8)
          .map(x => x.book);
        setRecommended(scored);
      }

      setLoading(false);
    })();
  }, [profile]);

  return (
    <div className="space-y-12">
      {/* Hero */}
      {!user && (
        <div className="relative bg-gradient-to-br from-amber-800 to-amber-600 rounded-2xl overflow-hidden text-white px-8 py-14 text-center">
          <div className="absolute inset-0 opacity-10">
            {Array.from({ length: 20 }).map((_, i) => (
              <div key={i} className="absolute" style={{ left: `${(i * 13) % 100}%`, top: `${(i * 17) % 100}%`, opacity: 0.5 }}>
                <BookOpen size={32} />
              </div>
            ))}
          </div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <h1 className="text-4xl font-bold mb-3">LlibreDirecte</h1>
            <p className="text-amber-100 text-lg mb-8">{T.tagline}</p>
            <div className="flex flex-wrap gap-3 justify-center">
              <Link
                to="/auth?mode=signup"
                className="bg-white text-amber-800 font-semibold px-6 py-3 rounded-xl hover:bg-amber-50 transition-colors shadow-lg"
              >
                {T.createAccount}
              </Link>
              <Link
                to="/books"
                className="border-2 border-white/60 text-white font-semibold px-6 py-3 rounded-xl hover:bg-white/10 transition-colors"
              >
                {T.browse}
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Stats strip */}
      {!user && (
        <div className="grid grid-cols-3 gap-4">
          {[
            { icon: <BookOpen size={24} className="text-amber-700" />, label: recent.length + '+' },
            { icon: <Users size={24} className="text-amber-700" />, label: '...' },
            { icon: <RefreshCw size={24} className="text-amber-700" />, label: '...' },
          ].slice(0, 1).concat([]).map((_, i) => null)}
          <div className="bg-white border border-stone-200 rounded-xl p-5 text-center">
            <BookOpen size={24} className="text-amber-700 mx-auto mb-2" />
            <p className="text-2xl font-bold text-stone-900">{recent.length}+</p>
            <p className="text-xs text-stone-500">{T.browse}</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl p-5 text-center">
            <Users size={24} className="text-amber-700 mx-auto mb-2" />
            <p className="text-2xl font-bold text-stone-900">100%</p>
            <p className="text-xs text-stone-500">{T.available}</p>
          </div>
          <div className="bg-white border border-stone-200 rounded-xl p-5 text-center">
            <RefreshCw size={24} className="text-amber-700 mx-auto mb-2" />
            <p className="text-2xl font-bold text-stone-900">Free</p>
            <p className="text-xs text-stone-500">{T.tradeRequest}</p>
          </div>
        </div>
      )}

      {/* Recommendations */}
      {user && recommended.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-stone-900">{T.recommendations}</h2>
            <Link to="/books" className="text-sm text-amber-700 hover:text-amber-800 font-medium flex items-center gap-1">
              {T.browse} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recommended.map(b => <BookCard key={b.id} book={b} />)}
          </div>
        </section>
      )}

      {user && recommended.length === 0 && profile && (profile.preferred_genres.length === 0 && profile.preferred_authors.length === 0) && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl px-6 py-5 flex items-start gap-4">
          <BookOpen size={24} className="text-amber-700 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-amber-900 font-medium">{T.recommendations}</p>
            <p className="text-sm text-amber-700 mt-1">{T.noPreferences}</p>
            <Link to="/profile" className="inline-block mt-2 text-sm font-medium text-amber-800 underline">{T.editProfile}</Link>
          </div>
        </div>
      )}

      {/* Recent books */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-stone-900">{T.recentBooks}</h2>
          <Link to="/books" className="text-sm text-amber-700 hover:text-amber-800 font-medium flex items-center gap-1">
            {T.allBooks} <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-stone-200 animate-pulse">
                <div className="aspect-[3/4] bg-stone-200 rounded-t-xl" />
                <div className="p-3 space-y-2">
                  <div className="h-3 bg-stone-200 rounded w-3/4" />
                  <div className="h-3 bg-stone-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="text-center py-16 text-stone-400">
            <BookOpen size={48} className="mx-auto mb-3 opacity-40" />
            <p>{T.noBooks}</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {recent.map(b => <BookCard key={b.id} book={b} />)}
          </div>
        )}
      </section>
    </div>
  );
}
