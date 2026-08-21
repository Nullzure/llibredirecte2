import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, MessageSquare, Edit, Trash2, CheckCircle, XCircle, BookOpen } from 'lucide-react';
import { supabase, Book } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import { CONDITIONS, GENRE_TRANSLATIONS } from '@/lib/translations';

export default function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { lang, T } = useLang();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [togglingAvail, setTogglingAvail] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase
        .from('books')
        .select('*, profiles(id, username, avatar_url, bio)')
        .eq('id', id)
        .maybeSingle();
      setBook(data as Book | null);
      setLoading(false);
    })();
  }, [id]);

  const handleDelete = async () => {
    if (!book) return;
    await supabase.from('books').delete().eq('id', book.id);
    navigate('/my-books');
  };

  const toggleAvailability = async () => {
    if (!book) return;
    setTogglingAvail(true);
    const { data } = await supabase
      .from('books')
      .update({ available: !book.available })
      .eq('id', book.id)
      .select()
      .single();
    if (data) setBook({ ...book, available: data.available });
    setTogglingAvail(false);
  };

  const handleStartChat = async () => {
    if (!user || !book) return;
    const otherId = book.user_id;
    const [u1, u2] = [user.id, otherId].sort();

    let { data: conv } = await supabase
      .from('conversations')
      .select('id')
      .eq('user1_id', u1)
      .eq('user2_id', u2)
      .eq('book_id', book.id)
      .maybeSingle();

    if (!conv) {
      const { data: newConv } = await supabase
        .from('conversations')
        .insert({ user1_id: u1, user2_id: u2, book_id: book.id })
        .select('id')
        .single();
      conv = newConv;
    }

    if (conv) navigate(`/messages/${conv.id}`);
  };

  if (loading) return (
    <div className="space-y-4 animate-pulse">
      <div className="h-6 w-24 bg-stone-200 rounded" />
      <div className="grid md:grid-cols-2 gap-8">
        <div className="aspect-[3/4] bg-stone-200 rounded-2xl" />
        <div className="space-y-4">
          <div className="h-8 bg-stone-200 rounded w-3/4" />
          <div className="h-5 bg-stone-200 rounded w-1/2" />
        </div>
      </div>
    </div>
  );

  if (!book) return (
    <div className="text-center py-20 text-stone-400">
      <BookOpen size={48} className="mx-auto mb-3 opacity-30" />
      <p>{T.noResults}</p>
    </div>
  );

  const isOwner = user?.id === book.user_id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-stone-500 hover:text-stone-900 text-sm font-medium transition-colors">
        <ArrowLeft size={16} /> {T.back}
      </button>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Cover */}
        <div className="aspect-[3/4] bg-stone-100 rounded-2xl overflow-hidden relative">
          {book.image_url ? (
            <img src={book.image_url} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <BookOpen size={80} className="text-stone-300" />
            </div>
          )}
          {!book.available && (
            <div className="absolute inset-0 bg-stone-900/40 flex items-center justify-center">
              <span className="bg-stone-800 text-white text-sm font-semibold px-4 py-2 rounded-full">
                {T.notAvailable}
              </span>
            </div>
          )}
        </div>

        {/* Details */}
        <div className="space-y-5">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              {book.genres.map(g => (
                <span key={g} className="text-xs font-medium bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
                  {GENRE_TRANSLATIONS[lang][g] ?? g}
                </span>
              ))}
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full
                ${book.condition === 'new' ? 'bg-green-100 text-green-800'
                  : book.condition === 'good' ? 'bg-blue-100 text-blue-800'
                  : book.condition === 'fair' ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-red-100 text-red-800'}`}
              >
                {CONDITIONS[lang][book.condition]}
              </span>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1
                ${book.available ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-500'}`}>
                {book.available ? <CheckCircle size={12} /> : <XCircle size={12} />}
                {book.available ? T.available : T.notAvailable}
              </span>
            </div>
            <h1 className="text-2xl font-bold text-stone-900 leading-tight">{book.title}</h1>
            <p className="text-stone-600 mt-1 font-medium">{book.author}</p>
          </div>

          {book.description && (
            <div>
              <h3 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-2">{T.aboutBook}</h3>
              <p className="text-stone-600 text-sm leading-relaxed">{book.description}</p>
            </div>
          )}

          {/* Poster */}
          {book.profiles && (
            <div className="bg-stone-50 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                {book.profiles.avatar_url
                  ? <img src={book.profiles.avatar_url} alt="" className="w-full h-full object-cover" />
                  : <User size={18} className="text-amber-600" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-stone-400">{T.postedBy}</p>
                <Link to={`/user/${book.user_id}`} className="font-semibold text-stone-800 text-sm hover:text-amber-700 transition-colors">
                  {book.profiles.username}
                </Link>
              </div>
              <p className="text-xs text-stone-400">{new Date(book.created_at).toLocaleDateString(lang)}</p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2 pt-1">
            {isOwner ? (
              <>
                <div className="flex gap-2">
                  <Link
                    to={`/edit-book/${book.id}`}
                    className="flex-1 flex items-center justify-center gap-2 bg-stone-800 hover:bg-stone-900 text-white py-2.5 rounded-xl text-sm font-medium transition-colors"
                  >
                    <Edit size={16} /> {T.editBook}
                  </Link>
                  <button
                    onClick={toggleAvailability}
                    disabled={togglingAvail}
                    className="flex-1 flex items-center justify-center gap-2 border-2 border-stone-200 hover:border-stone-300 text-stone-700 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
                  >
                    {book.available ? <XCircle size={16} /> : <CheckCircle size={16} />}
                    {book.available ? T.markUnavailable : T.markAvailable}
                  </button>
                </div>
                {!confirmDelete ? (
                  <button
                    onClick={() => setConfirmDelete(true)}
                    className="w-full flex items-center justify-center gap-2 text-red-600 hover:bg-red-50 py-2.5 rounded-xl text-sm font-medium transition-colors border border-transparent hover:border-red-200"
                  >
                    <Trash2 size={16} /> {T.deleteBook}
                  </button>
                ) : (
                  <div className="flex gap-2">
                    <button onClick={handleDelete} className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors">
                      {T.confirm}
                    </button>
                    <button onClick={() => setConfirmDelete(false)} className="flex-1 border border-stone-200 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-50 transition-colors">
                      {T.cancel}
                    </button>
                  </div>
                )}
              </>
            ) : user && book.available ? (
              <button
                onClick={handleStartChat}
                className="w-full flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-800 text-white py-3 rounded-xl font-semibold transition-colors shadow-sm"
              >
                <MessageSquare size={18} /> {T.startChat}
              </button>
            ) : !user ? (
              <Link
                to="/auth"
                className="w-full flex items-center justify-center gap-2 bg-amber-700 hover:bg-amber-800 text-white py-3 rounded-xl font-semibold transition-colors"
              >
                {T.logIn}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
