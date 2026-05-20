-- ═══════════════════════════════════════════════════════════════════════════════
-- ISI CONNECT — Données de démonstration (jury TerangaSkills)
-- ═══════════════════════════════════════════════════════════════════════════════
-- INSTRUCTIONS :
-- 1. Créer un compte dans Supabase Auth > Users > "Add user" :
--      Email    : demo@isi.sn
--      Password : Demo2024!
-- 2. Récupérer son UUID dans la colonne "User UID"
-- 3. Remplacer DEMO_USER_UUID ci-dessous par cet UUID (sans guillemets dans le DO $$)
-- 4. Exécuter ce fichier dans SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════════

DO $$
DECLARE
  demo_id  UUID := 'DEMO_USER_UUID';   -- ← Coller votre UUID ici
  disc1_id UUID;
  disc2_id UUID;
  disc3_id UUID;
  disc4_id UUID;
BEGIN

-- ─── 1. Profil admin du compte démo ──────────────────────────────────────────
UPDATE public.profiles SET
  full_name = 'Moussa Diallo',
  filiere   = 'Informatique',
  niveau    = 'M2',
  bio       = 'Étudiant en Master Informatique à l''ISI. Passionné de réseaux et de sécurité.',
  is_admin  = TRUE
WHERE id = demo_id;

-- ─── 2. Annonces ─────────────────────────────────────────────────────────────
INSERT INTO public.announcements (title, content, type, created_by) VALUES
  (
    'Bienvenue sur ISI Connect ! 🎉',
    'La plateforme officielle des étudiants de l''ISI est maintenant disponible. Partagez vos cours, posez vos questions et préparez vos examens avec toute la communauté ISI.',
    'info',
    demo_id
  ),
  (
    'Examens de fin de semestre S2 2024',
    'Les examens du second semestre se dérouleront du 15 au 30 Juin 2024. Consultez l''espace Examens pour accéder aux anciens sujets et vous préparer efficacement. Bon courage à tous !',
    'urgent',
    demo_id
  ),
  (
    'Hackathon ISI 2024 — Inscriptions ouvertes',
    'L''ISI organise son hackathon annuel les 20-21 Juillet 2024. Thème : Intelligence Artificielle au service de l''Afrique. Prix : 500 000 FCFA pour l''équipe gagnante. Inscriptions jusqu''au 10 Juillet.',
    'event',
    demo_id
  ),
  (
    'Changement horaire — Cours Réseaux Avancés',
    'Suite aux changements du calendrier académique, les cours de Réseaux Avancés sont désormais le Mercredi de 8h à 12h en Salle B204. Merci de noter ce changement.',
    'info',
    demo_id
  );

-- ─── 3. Documents ─────────────────────────────────────────────────────────────
INSERT INTO public.documents (title, description, file_url, file_name, file_size, category_id, uploaded_by, downloads) VALUES
  (
    'Cours Réseaux — Modèle OSI et TCP/IP',
    'Introduction complète au modèle OSI, les 7 couches, leurs rôles et protocoles associés. Comparaison avec le modèle TCP/IP. Idéal pour la révision.',
    'https://www.africau.edu/images/default/sample.pdf',
    'cours-reseaux-osi.pdf', 1245000, 'reseaux', demo_id, 47
  ),
  (
    'TD Programmation Python — Structures de données',
    'Exercices corrigés sur les listes, dictionnaires, tuples et sets en Python. Niveau L2. Inclut des problèmes de tri et de recherche.',
    'https://www.africau.edu/images/default/sample.pdf',
    'td-python-structures.pdf', 892000, 'programmation', demo_id, 83
  ),
  (
    'Cours Base de Données — SQL Avancé',
    'Jointures, sous-requêtes, vues, procédures stockées et triggers. Exemples pratiques avec PostgreSQL. Cours complet Semestre 2.',
    'https://www.africau.edu/images/default/sample.pdf',
    'cours-sql-avance.pdf', 1567000, 'base_de_donnees', demo_id, 62
  ),
  (
    'Introduction aux Télécommunications 5G',
    'Architecture des réseaux 5G, NR, beamforming, massive MIMO. Support du cours magistral Semestre 2. Schémas et diagrammes inclus.',
    'https://www.africau.edu/images/default/sample.pdf',
    'intro-5g-telecoms.pdf', 2103000, 'telecoms', demo_id, 29
  ),
  (
    'Algorithmique et Complexité — Fiches de révision',
    'Résumé de cours avec exercices résolus : tri, graphes, programmation dynamique, NP-complétude. Préparation examen final.',
    'https://www.africau.edu/images/default/sample.pdf',
    'algo-complexite-revision.pdf', 734000, 'mathematiques', demo_id, 115
  ),
  (
    'Guide Installation et Configuration Ubuntu 22.04',
    'Guide pas-à-pas pour l''installation d''Ubuntu 22.04 LTS, configuration réseau, installation des outils de développement pour les étudiants ISI.',
    'https://www.africau.edu/images/default/sample.pdf',
    'guide-ubuntu-2204.pdf', 456000, 'general', demo_id, 201
  ),
  (
    'Cours Sécurité Informatique — Cryptographie',
    'Chiffrement symétrique et asymétrique, AES, RSA, hachage SHA. Applications pratiques en sécurité réseau. Niveau M1.',
    'https://www.africau.edu/images/default/sample.pdf',
    'cours-crypto-securite.pdf', 1830000, 'reseaux', demo_id, 38
  );

-- ─── 4. Examens ───────────────────────────────────────────────────────────────
INSERT INTO public.exams (title, subject, year, semester, filiere, file_url, file_name, uploaded_by) VALUES
  ('Examen Réseaux Informatiques — S1 2023',  'Réseaux Informatiques', 2023, 'S1',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-reseaux-s1-2023.pdf',   demo_id),
  ('Examen Base de Données — S2 2023',        'Base de Données',       2023, 'S2',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-bdd-s2-2023.pdf',       demo_id),
  ('Rattrapage Algorithmique 2023',            'Algorithmique',         2023, 'Rattrapage','Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'rattrapage-algo-2023.pdf',   demo_id),
  ('Examen Programmation Python — S2 2023',   'Programmation Python',  2023, 'S2',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-python-s2-2023.pdf',    demo_id),
  ('Examen Réseaux Informatiques — S1 2022',  'Réseaux Informatiques', 2022, 'S1',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-reseaux-s1-2022.pdf',   demo_id),
  ('Examen Base de Données — S1 2022',        'Base de Données',       2022, 'S1',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-bdd-s1-2022.pdf',       demo_id),
  ('Examen Télécommunications — S1 2023',     'Télécommunications',    2023, 'S1',        'Télécommunications', 'https://www.africau.edu/images/default/sample.pdf', 'exam-telecoms-s1-2023.pdf', demo_id),
  ('Examen Sécurité Informatique — S2 2022',  'Sécurité Informatique', 2022, 'S2',        'Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'exam-securite-s2-2022.pdf',  demo_id),
  ('Rattrapage Base de Données 2022',          'Base de Données',       2022, 'Rattrapage','Informatique', 'https://www.africau.edu/images/default/sample.pdf', 'rattrapage-bdd-2022.pdf',    demo_id);

-- ─── 5. Discussions ───────────────────────────────────────────────────────────
disc1_id := gen_random_uuid();
disc2_id := gen_random_uuid();
disc3_id := gen_random_uuid();
disc4_id := gen_random_uuid();

INSERT INTO public.discussions (id, title, filiere, created_by, is_pinned) VALUES
  (disc1_id, 'Comment comprendre le routage OSPF rapidement ?',              'Informatique',       demo_id, TRUE),
  (disc2_id, 'Différence entre TCP et UDP — quelqu''un peut expliquer ?',   'Informatique',       demo_id, FALSE),
  (disc3_id, 'Quelles ressources pour apprendre Python efficacement ?',      'Génie Logiciel',     demo_id, FALSE),
  (disc4_id, 'Conseils pour réussir l''examen de Base de Données ?',        'Informatique',       demo_id, FALSE);

-- ─── 6. Messages ──────────────────────────────────────────────────────────────
INSERT INTO public.messages (discussion_id, user_id, content) VALUES
  -- Discussion OSPF
  (disc1_id, demo_id, 'Bonjour à tous ! Je bloque sur OSPF depuis 2 jours. Comment fonctionne l''élection du DR/BDR sur un réseau multi-accès ?'),
  (disc1_id, demo_id, 'J''ai lu le cours mais je ne comprends pas pourquoi on a besoin d''un DR. Est-ce que quelqu''un peut expliquer simplement ?'),
  (disc1_id, demo_id, 'OK j''ai trouvé ! Sur un réseau Ethernet avec N routeurs, sans DR chaque routeur formerait N-1 adjacences. Avec le DR, chaque routeur ne forme qu''une adjacence avec le DR. Ça réduit drastiquement le nombre d''échanges LSA ! 🎉'),
  (disc1_id, demo_id, 'Pour configurer la priorité sur Cisco : `ip ospf priority [0-255]` sur l''interface. Priorité 0 = jamais DR. Par défaut c''est 1.'),

  -- Discussion TCP vs UDP
  (disc2_id, demo_id, 'TCP vs UDP est une question classique d''examen. Voici un résumé rapide :'),
  (disc2_id, demo_id, '🔵 TCP : orienté connexion (3-way handshake), fiable, contrôle de flux et de congestion, ordonné. Utilisation : HTTP/S, FTP, email, SSH.'),
  (disc2_id, demo_id, '🟠 UDP : sans connexion, pas de garantie de livraison, pas d''ordre, mais très rapide et léger. Utilisation : DNS, streaming vidéo, jeux en ligne, VoIP.'),
  (disc2_id, demo_id, 'Moyen mnémotechnique : TCP = Très Certain de livrer, UDP = Ultra rapide mais Désordonné 😄'),

  -- Discussion Python
  (disc3_id, demo_id, 'Pour Python, voici ma roadmap personnelle après 3 ans de pratique :'),
  (disc3_id, demo_id, '1️⃣ Bases : variables, types, conditions, boucles, fonctions → python.org/docs (officiel)'),
  (disc3_id, demo_id, '2️⃣ Structures de données : listes, dicts, sets, tuples → pratiquez sur LeetCode Easy'),
  (disc3_id, demo_id, '3️⃣ POO : classes, héritage, encapsulation → faites un mini-projet'),
  (disc3_id, demo_id, '4️⃣ Bibliothèques : NumPy, Pandas pour la data, Flask/FastAPI pour les APIs. J''ai mis des ressources dans l''espace Documents ! 📚'),

  -- Discussion BDD
  (disc4_id, demo_id, 'Pour l''examen de BDD, les points les plus importants selon le prof :'),
  (disc4_id, demo_id, '✅ Modélisation (MCD → MLD → MPD) — souvent 30% de la note'),
  (disc4_id, demo_id, '✅ Requêtes SQL : SELECT avec JOIN, GROUP BY, HAVING, sous-requêtes corrélées'),
  (disc4_id, demo_id, '✅ Normalisation : 1NF, 2NF, 3NF, BCNF — savoir identifier et corriger les anomalies'),
  (disc4_id, demo_id, '✅ Transactions : ACID, COMMIT, ROLLBACK, niveaux d''isolation'),
  (disc4_id, demo_id, 'J''ai uploadé le cours SQL Avancé dans Documents — il couvre tout ça ! Bon courage 💪');

-- ─── 7. Mise à jour des updated_at des discussions ────────────────────────────
UPDATE public.discussions SET updated_at = NOW() - INTERVAL '2 minutes' WHERE id = disc1_id;
UPDATE public.discussions SET updated_at = NOW() - INTERVAL '15 minutes' WHERE id = disc2_id;
UPDATE public.discussions SET updated_at = NOW() - INTERVAL '1 hour'    WHERE id = disc3_id;
UPDATE public.discussions SET updated_at = NOW() - INTERVAL '3 hours'   WHERE id = disc4_id;

RAISE NOTICE '✅ Données de démonstration insérées avec succès !';
RAISE NOTICE '   → 4 annonces';
RAISE NOTICE '   → 7 documents';
RAISE NOTICE '   → 9 examens';
RAISE NOTICE '   → 4 discussions avec messages';

END $$;
