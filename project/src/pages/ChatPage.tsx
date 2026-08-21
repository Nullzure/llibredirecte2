import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Send, ArrowLeft, User, BookOpen } from 'lucide-react';
import { supabase, Conversation, Message, Profile } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { useLang } from '@/contexts/LanguageContext';

export default function ChatPage() {
  const { id } = useParams<{ id?: string }>();
  const { user } = useAuth();
  const { T } = useLang();
  const navigate = useNavigate();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    loadConversations();
  }, [user]);

  useEffect(() => {
    if (id && conversations.length > 0) {
      const conv = conversations.find(c => c.id === id);
      if (conv) setActiveConv(conv);
    }
  }, [id, conversations]);

  useEffect(() => {
    if (!activeConv) return;
    loadMessages(activeConv.id);

    const channel = supabase
      .channel(`messages:${activeConv.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${activeConv.id}`,
      }, payload => {
        setMessages(prev => [...prev, payload.new as Message]);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activeConv]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('conversations')
      .select('*, books(id, title, image_url)')
      .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
      .order('created_at', { ascending: false });

    if (!data) { setLoadingConvs(false); return; }

    const enriched: Conversation[] = await Promise.all((data as any[]).map(async (conv) => {
      const otherId = conv.user1_id === user.id ? conv.user2_id : conv.user1_id;
      const { data: profile } = await supabase
        .from('profiles')
        .select('id, username, avatar_url')
        .eq('id', otherId)
        .maybeSingle();

      const { data: lastMsg } = await supabase
        .from('messages')
        .select('content, created_at')
        .eq('conversation_id', conv.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      return { ...conv, other_profile: profile as Profile, last_message: lastMsg as Message, book: conv.books };
    }));

    setConversations(enriched);
    setLoadingConvs(false);

    if (id) {
      const conv = enriched.find(c => c.id === id);
      if (conv) setActiveConv(conv);
    }
  };

  const loadMessages = async (convId: string) => {
    setLoadingMsgs(true);
    const { data } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', convId)
      .order('created_at', { ascending: true });
    setMessages((data as Message[]) ?? []);
    setLoadingMsgs(false);

    if (user) {
      await supabase
        .from('messages')
        .update({ read: true })
        .eq('conversation_id', convId)
        .neq('sender_id', user.id);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConv || !user || sending) return;
    setSending(true);
    const content = newMessage.trim();
    setNewMessage('');
    await supabase.from('messages').insert({
      conversation_id: activeConv.id,
      sender_id: user.id,
      content,
    });
    setSending(false);
  };

  const selectConversation = (conv: Conversation) => {
    setActiveConv(conv);
    navigate(`/messages/${conv.id}`, { replace: true });
  };

  if (!user) return (
    <div className="text-center py-16">
      <Link to="/auth" className="text-amber-700 font-medium">{T.logIn}</Link>
    </div>
  );

  return (
    <div className="h-[calc(100vh-12rem)] bg-white rounded-2xl border border-stone-200 overflow-hidden flex">
      {/* Sidebar */}
      <div className={`w-full md:w-72 border-r border-stone-200 flex flex-col flex-shrink-0 ${activeConv ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-stone-200">
          <h2 className="font-semibold text-stone-900">{T.messages}</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {loadingConvs ? (
            <div className="p-4 space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="animate-pulse flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-stone-200 flex-shrink-0" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-stone-200 rounded w-2/3" />
                    <div className="h-3 bg-stone-200 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-stone-400 text-sm">
              <p>{T.noConversations}</p>
            </div>
          ) : (
            conversations.map(conv => (
              <button
                key={conv.id}
                onClick={() => selectConversation(conv)}
                className={`w-full p-4 text-left flex gap-3 hover:bg-stone-50 transition-colors border-b border-stone-100
                  ${activeConv?.id === conv.id ? 'bg-amber-50 border-l-2 border-l-amber-700' : ''}`}
              >
                <div className="w-10 h-10 rounded-full bg-amber-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                  {conv.other_profile?.avatar_url
                    ? <img src={conv.other_profile.avatar_url} alt="" className="w-full h-full object-cover" />
                    : <User size={18} className="text-amber-600" />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-stone-900 text-sm truncate">{conv.other_profile?.username ?? '...'}</p>
                  {conv.book && (
                    <p className="text-xs text-amber-700 truncate flex items-center gap-1">
                      <BookOpen size={10} /> {(conv.book as any).title}
                    </p>
                  )}
                  {conv.last_message && (
                    <p className="text-xs text-stone-400 truncate">{(conv.last_message as any).content}</p>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat area */}
      <div className={`flex-1 flex flex-col ${!activeConv ? 'hidden md:flex' : 'flex'}`}>
        {!activeConv ? (
          <div className="flex-1 flex items-center justify-center text-stone-400">
            <div className="text-center">
              <BookOpen size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">{T.noConversations}</p>
            </div>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div className="p-4 border-b border-stone-200 flex items-center gap-3">
              <button
                className="md:hidden text-stone-500 hover:text-stone-900 mr-1"
                onClick={() => { setActiveConv(null); navigate('/messages', { replace: true }); }}
              >
                <ArrowLeft size={20} />
              </button>
              <div className="w-9 h-9 rounded-full bg-amber-100 overflow-hidden flex-shrink-0 flex items-center justify-center">
                {activeConv.other_profile?.avatar_url
                  ? <img src={activeConv.other_profile.avatar_url} alt="" className="w-full h-full object-cover" />
                  : <User size={16} className="text-amber-600" />
                }
              </div>
              <div>
                <p className="font-semibold text-stone-900 text-sm">{activeConv.other_profile?.username}</p>
                {activeConv.book && (
                  <Link to={`/books/${activeConv.book_id}`} className="text-xs text-amber-700 hover:underline flex items-center gap-1">
                    <BookOpen size={10} /> {(activeConv.book as any).title}
                  </Link>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loadingMsgs ? (
                <div className="space-y-3">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className={`flex ${i % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                      <div className="h-10 w-40 bg-stone-200 rounded-2xl animate-pulse" />
                    </div>
                  ))}
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-stone-400 py-10 text-sm">{T.noMessages}</div>
              ) : (
                messages.map(msg => {
                  const mine = msg.sender_id === user?.id;
                  return (
                    <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-sm px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                        ${mine
                          ? 'bg-amber-700 text-white rounded-br-sm'
                          : 'bg-stone-100 text-stone-800 rounded-bl-sm'}`}
                      >
                        {msg.content}
                        <span className={`block text-xs mt-1 ${mine ? 'text-amber-200' : 'text-stone-400'}`}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-4 border-t border-stone-200 flex gap-2">
              <input
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                placeholder={T.typeMessage}
                className="flex-1 px-4 py-2.5 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent"
              />
              <button
                type="submit"
                disabled={!newMessage.trim() || sending}
                className="bg-amber-700 hover:bg-amber-800 text-white p-2.5 rounded-xl disabled:opacity-50 transition-colors"
              >
                <Send size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
