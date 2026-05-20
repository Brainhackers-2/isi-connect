-- ═══════════════════════════════════════════════════════════════════════════════
-- ISI CONNECT — Schéma complet Supabase
-- Exécuter dans l'ordre dans l'éditeur SQL de Supabase
-- ═══════════════════════════════════════════════════════════════════════════════

-- ─── Extensions ────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : profiles
-- Profil étendu lié à auth.users (créé automatiquement à l'inscription)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  avatar_url  TEXT,
  filiere     TEXT NOT NULL DEFAULT 'Informatique',
  niveau      TEXT NOT NULL DEFAULT 'L1',
  bio         TEXT,
  is_admin    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour les recherches fréquentes
CREATE INDEX IF NOT EXISTS idx_profiles_filiere ON public.profiles(filiere);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Profils visibles par tous les utilisateurs connectés"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Chaque utilisateur modifie uniquement son profil"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Trigger : création automatique du profil à l'inscription
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, filiere, niveau)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'Utilisateur'),
    COALESCE(NEW.raw_user_meta_data->>'filiere', 'Informatique'),
    COALESCE(NEW.raw_user_meta_data->>'niveau', 'L1')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : categories
-- Catégories de documents (données fixes)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.categories (
  id         TEXT PRIMARY KEY,
  label      TEXT NOT NULL,
  icon       TEXT NOT NULL,
  color      TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Catégories visibles par tous"
  ON public.categories FOR SELECT
  USING (TRUE);

-- Données initiales
INSERT INTO public.categories (id, label, icon, color) VALUES
  ('reseaux',         'Réseaux',          'wifi-outline',        '#3B82F6'),
  ('programmation',   'Programmation',    'code-slash-outline',  '#10B981'),
  ('base_de_donnees', 'Base de données',  'server-outline',      '#F59E0B'),
  ('telecoms',        'Télécoms',         'radio-outline',       '#8B5CF6'),
  ('mathematiques',   'Mathématiques',    'calculator-outline',  '#EF4444'),
  ('general',         'Général',          'book-outline',        '#6C63FF')
ON CONFLICT (id) DO NOTHING;


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : documents
-- Cours, TD, TP uploadés par les étudiants
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.documents (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  description TEXT,
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  file_size   BIGINT,
  category_id TEXT NOT NULL REFERENCES public.categories(id),
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  downloads   INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_documents_category    ON public.documents(category_id);
CREATE INDEX IF NOT EXISTS idx_documents_uploaded_by ON public.documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_created_at  ON public.documents(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_documents_title_fts   ON public.documents USING GIN(to_tsvector('french', title));

-- RLS
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Documents visibles par tous les connectés"
  ON public.documents FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Un étudiant peut publier des documents"
  ON public.documents FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Un étudiant ne modifie que ses documents"
  ON public.documents FOR UPDATE
  TO authenticated
  USING (auth.uid() = uploaded_by)
  WITH CHECK (auth.uid() = uploaded_by);

CREATE POLICY "Un étudiant ne supprime que ses documents"
  ON public.documents FOR DELETE
  TO authenticated
  USING (auth.uid() = uploaded_by);

-- Trigger : mise à jour de updated_at
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER documents_updated_at
  BEFORE UPDATE ON public.documents
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : exams
-- Anciens examens filtrables par matière et année
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.exams (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  subject     TEXT NOT NULL,
  year        INTEGER NOT NULL,
  semester    TEXT NOT NULL CHECK (semester IN ('S1', 'S2', 'Rattrapage')),
  filiere     TEXT NOT NULL,
  file_url    TEXT NOT NULL,
  file_name   TEXT NOT NULL,
  uploaded_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_exams_subject ON public.exams(subject);
CREATE INDEX IF NOT EXISTS idx_exams_year    ON public.exams(year DESC);
CREATE INDEX IF NOT EXISTS idx_exams_filiere ON public.exams(filiere);

-- RLS
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Examens visibles par tous les connectés"
  ON public.exams FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Seuls les admins publient des examens"
  ON public.exams FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE)
    OR auth.uid() = uploaded_by
  );


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : announcements
-- Annonces officielles (administration, professeurs)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.announcements (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title      TEXT NOT NULL,
  content    TEXT NOT NULL,
  type       TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'urgent', 'event')),
  created_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON public.announcements(created_at DESC);

-- RLS
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Annonces visibles par tous les connectés"
  ON public.announcements FOR SELECT
  TO authenticated
  USING (expires_at IS NULL OR expires_at > NOW());

CREATE POLICY "Seuls les admins publient des annonces"
  ON public.announcements FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE)
  );


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : discussions
-- Fils de discussion par filière
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.discussions (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  filiere     TEXT NOT NULL,
  created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_pinned   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_discussions_filiere    ON public.discussions(filiere);
CREATE INDEX IF NOT EXISTS idx_discussions_updated_at ON public.discussions(updated_at DESC);

-- RLS
ALTER TABLE public.discussions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Discussions visibles par tous les connectés"
  ON public.discussions FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Un étudiant peut créer une discussion"
  ON public.discussions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "L'auteur peut modifier sa discussion"
  ON public.discussions FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by);

CREATE TRIGGER discussions_updated_at
  BEFORE UPDATE ON public.discussions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


-- ═══════════════════════════════════════════════════════════════════════════════
-- TABLE : messages
-- Messages temps réel dans une discussion (Supabase Realtime)
-- ═══════════════════════════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.messages (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  discussion_id UUID NOT NULL REFERENCES public.discussions(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content       TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 2000),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_messages_discussion_id ON public.messages(discussion_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at    ON public.messages(created_at ASC);

-- RLS
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Messages visibles par les membres connectés"
  ON public.messages FOR SELECT
  TO authenticated
  USING (TRUE);

CREATE POLICY "Un étudiant peut envoyer un message"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "L'auteur peut supprimer son message"
  ON public.messages FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Activer Realtime sur messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;


-- ═══════════════════════════════════════════════════════════════════════════════
-- STORAGE BUCKETS
-- ═══════════════════════════════════════════════════════════════════════════════

-- Bucket : avatars (photos de profil)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars', 'avatars', TRUE, 2097152,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
) ON CONFLICT (id) DO NOTHING;

-- Bucket : documents (cours, TD, TP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents', 'documents', TRUE, 20971520,
  ARRAY['application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- Bucket : exams (anciens examens)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'exams', 'exams', TRUE, 20971520,
  ARRAY['application/pdf']
) ON CONFLICT (id) DO NOTHING;

-- Politiques Storage — avatars
CREATE POLICY "Avatar lisible publiquement"
  ON storage.objects FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Utilisateur upload son avatar"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

CREATE POLICY "Utilisateur met à jour son avatar"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

-- Politiques Storage — documents
CREATE POLICY "Documents PDF lisibles publiquement"
  ON storage.objects FOR SELECT USING (bucket_id = 'documents');

CREATE POLICY "Utilisateur connecté upload un document"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'documents' AND (storage.foldername(name))[1] = auth.uid()::TEXT);

-- Politiques Storage — exams
CREATE POLICY "Examens PDF lisibles publiquement"
  ON storage.objects FOR SELECT USING (bucket_id = 'exams');

CREATE POLICY "Admin upload les examens"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'exams'
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND is_admin = TRUE)
  );


-- ═══════════════════════════════════════════════════════════════════════════════
-- DONNÉES DE DÉMONSTRATION (pour la démo jury)
-- ═══════════════════════════════════════════════════════════════════════════════

-- Compte démo admin (à créer manuellement dans Supabase Auth avec email: demo@isi.sn / pass: Demo2024!)
-- Ensuite exécuter :
-- UPDATE public.profiles SET is_admin = TRUE WHERE id = '<UUID du compte demo>';

-- Annonces de démonstration (remplacer DEMO_USER_ID par l'UUID réel après création)
-- INSERT INTO public.announcements (title, content, type, created_by) VALUES
--   ('Bienvenue sur ISI Connect !', 'La plateforme officielle des étudiants de l''ISI est maintenant disponible.', 'info', 'DEMO_USER_ID'),
--   ('Examens de fin de semestre', 'Les examens du S2 commencent le 15 Juin 2024. Consultez l''espace Examens.', 'urgent', 'DEMO_USER_ID'),
--   ('Hackathon ISI 2024', 'Inscrivez-vous pour le hackathon annuel de l''ISI. Prix : 500 000 FCFA !', 'event', 'DEMO_USER_ID');
