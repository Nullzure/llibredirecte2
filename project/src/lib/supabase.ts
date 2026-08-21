import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  username: string;
  avatar_url: string | null;
  bio: string | null;
  preferred_genres: string[];
  preferred_authors: string[];
  created_at: string;
};

export type Book = {
  id: string;
  user_id: string;
  title: string;
  author: string;
  description: string | null;
  genres: string[];
  image_url: string | null;
  condition: 'new' | 'good' | 'fair' | 'poor';
  language: string;
  available: boolean;
  created_at: string;
  profiles?: Profile;
};

export type Conversation = {
  id: string;
  user1_id: string;
  user2_id: string;
  book_id: string | null;
  created_at: string;
  other_profile?: Profile;
  book?: Book;
  last_message?: Message;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read: boolean;
  created_at: string;
};
