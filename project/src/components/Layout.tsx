import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Search, MessageSquare, User, PlusCircle, LogOut, Menu, X, Home } from 'lucide-react';
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';
import type { Lang } from '@/lib/translations';

const LANGS: { code: Lang; label: string }[] = [
  { code: 'ca', label: 'CAT2' },
  { code: 'es', label: 'ESP' },
  { code: 'en', label: 'ENG' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, profile } = useAuth();
  const { lang, setLang, T } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path: string) => location.pathname === path;

  const navLink = (to: string, icon: React.ReactNode, label: string) => (
    <Link
      to={to}
      onClick={() => setMenuOpen(false)}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors
        ${isActive(to) ? 'bg-amber-100 text-amber-800' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'}`}
    >
      {icon}
      <span>{label}</span>
    </Link>
  );

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-amber-700 rounded-lg flex items-center justify-center">
              <BookOpen size={18} className="text-white" />
            </div>
            <span className="font-bold text-stone-900 text-lg tracking-tight">LlibreDirecte</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLink('/', <Home size={16} />, T.home)}
            {navLink('/books', <Search size={16} />, T.browse)}
            {user && navLink('/messages', <MessageSquare size={16} />, T.messages)}
            {user && navLink('/my-books', <BookOpen size={16} />, T.myBooks)}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Language switcher */}
            <div className="hidden sm:flex items-center bg-stone-100 rounded-lg p-0.5 gap-0.5">
              {LANGS.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => setLang(code)}
                  className={`text-xs font-semibold px-2 py-1 rounded-md transition-colors
                    ${lang === code ? 'bg-white text-amber-800 shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>

            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/add-book"
                  className="flex items-center gap-1.5 bg-amber-700 hover:bg-amber-800 text-white text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
                >
                  <PlusCircle size={15} />
                  {T.addBook}
                </Link>
                <Link to="/profile" className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center overflow-hidden border-2 border-amber-200 hover:border-amber-400 transition-colors">
                  {profile?.avatar_url
                    ? <img src={profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    : <User size={16} className="text-amber-700" />
                  }
                </Link>
                <button onClick={handleLogout} className="text-stone-400 hover:text-stone-600 transition-colors">
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/auth" className="text-sm font-medium text-stone-600 hover:text-stone-900 px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors">
                  {T.logIn}
                </Link>
                <Link to="/auth?mode=signup" className="text-sm font-medium bg-amber-700 hover:bg-amber-800 text-white px-3 py-1.5 rounded-lg transition-colors">
                  {T.signUp}
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button
              className="md:hidden p-2 text-stone-500 hover:text-stone-700 rounded-lg hover:bg-stone-100 transition-colors"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white px-4 py-3 space-y-1">
            {navLink('/', <Home size={16} />, T.home)}
            {navLink('/books', <Search size={16} />, T.browse)}
            {user && navLink('/messages', <MessageSquare size={16} />, T.messages)}
            {user && navLink('/my-books', <BookOpen size={16} />, T.myBooks)}
            {user && navLink('/profile', <User size={16} />, T.profile)}
            {user && (
              <Link
                to="/add-book"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-amber-700 text-white"
              >
                <PlusCircle size={16} /> {T.addBook}
              </Link>
            )}
            {user ? (
              <button onClick={handleLogout} className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100">
                <LogOut size={16} /> {T.logOut}
              </button>
            ) : (
              <>
                <Link to="/auth" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-stone-600 hover:bg-stone-100">
                  {T.logIn}
                </Link>
                <Link to="/auth?mode=signup" onClick={() => setMenuOpen(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-amber-700 text-white">
                  {T.signUp}
                </Link>
              </>
            )}
            <div className="flex items-center gap-1 pt-2 border-t border-stone-100">
              {LANGS.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => { setLang(code); setMenuOpen(false); }}
                  className={`text-xs font-semibold px-2 py-1 rounded-md transition-colors
                    ${lang === code ? 'bg-amber-100 text-amber-800' : 'text-stone-500 hover:text-stone-700'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-stone-200 py-6 text-center text-sm text-stone-400">
        <div className="flex items-center justify-center gap-2">
          <BookOpen size={14} className="text-amber-600" />
          <span>LlibreDirecte &copy; {new Date().getFullYear()}</span>
        </div>
      </footer>
    </div>
  );
}
