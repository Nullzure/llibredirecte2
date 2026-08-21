import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, PlusCircle, Edit } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import BookCard from '@/components/BookCard';

export default function MyBooksPage() {
  const { user } = useAuth();
  const { T } = useLang();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('books')
        .select('*, profiles(id, username, avatar_url)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      setBooks((data as Book[]) ?? []);
      setLoading(false);
    })();
  }, [user]);

  if (!user) return (
    <div className="text-center py-16">
      <Link to="/auth" className="text-amber-700 font-medium">{T.logIn}</Link>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-stone-900">{T.myBooks}</h1>
        <Link
          to="/add-book"
          className="flex items-center gap-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
        >
          <PlusCircle size={16} /> {T.addBook}
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-stone-200 animate-pulse">
              <div className="aspect-[3/4] bg-stone-200 rounded-t-xl" />
              <div className="p-3 space-y-2">
                <div className="h-3 bg-stone-200 rounded w-3/4" />
                <div className="h-3 bg-stone-200 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
          <BookOpen size={48} className="mx-auto mb-4 text-stone-300" />
          <p className="text-stone-500 mb-4">{T.noBooks}</p>
          <Link
            to="/add-book"
            className="inline-flex items-center gap-2 bg-amber-700 hover:bg-amber-800 text-white text-sm font-medium px-5 py-2.5 rounded-xl transition-colors"
          >
            <PlusCircle size={16} /> {T.addBook}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {books.map(b => (
            <div key={b.id} className="relative group">
              <BookCard book={b} />
              <Link
                to={`/edit-book/${b.id}`}
                className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-stone-600 hover:text-amber-800 p-1.5 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Edit size={14} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
