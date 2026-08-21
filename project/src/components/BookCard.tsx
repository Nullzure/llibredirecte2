import { Link } from 'react-router-dom';
import { User, BookOpen } from 'lucide-react';
import type { Book } from '@/lib/supabase';
import { useLang } from '@/contexts/LanguageContext';
import { CONDITIONS, GENRE_TRANSLATIONS } from '@/lib/translations';

const CONDITION_COLORS: Record<string, string> = {
  new: 'bg-green-100 text-green-800',
  good: 'bg-blue-100 text-blue-800',
  fair: 'bg-yellow-100 text-yellow-800',
  poor: 'bg-red-100 text-red-800',
};

export default function BookCard({ book }: { book: Book }) {
  const { lang, T } = useLang();

  const firstGenre = book.genres?.[0];
  const genreLabel = firstGenre ? (GENRE_TRANSLATIONS[lang][firstGenre] ?? firstGenre) : null;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group bg-white rounded-xl border border-stone-200 overflow-hidden hover:shadow-md hover:border-amber-200 transition-all duration-200 flex flex-col"
    >
      {/* Cover image */}
      <div className="aspect-[3/4] bg-stone-100 relative overflow-hidden">
        {book.image_url ? (
          <img
            src={book.image_url}
            alt={book.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen size={40} className="text-stone-300" />
          </div>
        )}
        {!book.available && (
          <div className="absolute inset-0 bg-stone-900/50 flex items-center justify-center">
            <span className="text-white text-xs font-semibold bg-stone-700 px-2 py-1 rounded">
              {T.notAvailable}
            </span>
          </div>
        )}
        {genreLabel && (
          <div className="absolute top-2 left-2">
            <span className="text-xs font-medium bg-amber-700/90 text-white px-2 py-0.5 rounded-full backdrop-blur-sm">
              {genreLabel}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3 flex flex-col gap-1 flex-1">
        <h3 className="font-semibold text-stone-900 text-sm leading-snug line-clamp-2 group-hover:text-amber-800 transition-colors">
          {book.title}
        </h3>
        <p className="text-stone-500 text-xs">{book.author}</p>

        <div className="mt-auto pt-2 flex items-center justify-between">
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${CONDITION_COLORS[book.condition] ?? 'bg-stone-100 text-stone-600'}`}>
            {CONDITIONS[lang][book.condition]}
          </span>
          {book.profiles && (
            <span className="flex items-center gap-1 text-xs text-stone-400">
              {book.profiles.avatar_url
                ? <img src={book.profiles.avatar_url} alt="" className="w-4 h-4 rounded-full object-cover" />
                : <User size={12} />
              }
              <span className="max-w-[80px] truncate">{book.profiles.username}</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
