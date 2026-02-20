-- 🚨 RESET DB: Drop existing tables first!
DROP TABLE IF EXISTS public.comments;
DROP TABLE IF EXISTS public.votes;
DROP TABLE IF EXISTS public.players;
DROP TABLE IF EXISTS public.categories;

-- Now recreate everything cleanly
-- Categories
CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    icon text,
    bg_color text
);

-- Players
CREATE TABLE public.players (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    name text NOT NULL,
    team text,
    image_url text, 
    stats jsonb,
    description text,
    is_active boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

-- Votes
CREATE TABLE public.votes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    pick_1 uuid REFERENCES public.players(id),
    pick_2 uuid REFERENCES public.players(id),
    pick_3 uuid REFERENCES public.players(id),
    ip_address text,
    created_at timestamptz DEFAULT now()
);

-- Comments
CREATE TABLE public.comments (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    player_id uuid REFERENCES public.players(id),
    nickname text NOT NULL,
    password text,
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- RLS
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.players ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read categories" ON public.categories FOR SELECT TO anon USING (true);
CREATE POLICY "Public read players" ON public.players FOR SELECT TO anon USING (true);
CREATE POLICY "Public read votes" ON public.votes FOR SELECT TO anon USING (true);
CREATE POLICY "Public read comments" ON public.comments FOR SELECT TO anon USING (true);

CREATE POLICY "Anon insert votes" ON public.votes FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon insert comments" ON public.comments FOR INSERT TO anon WITH CHECK (true);

-- Seed Categories
INSERT INTO public.categories (name, icon, bg_color) VALUES 
('Football', '⚽', 'bg-gradient-to-br from-green-500 to-green-700'),
('Basketball', '🏀', 'bg-gradient-to-br from-orange-500 to-orange-700');

-- Seed Players
DO $$
DECLARE
    cat_soccer uuid;
    cat_basketball uuid;
BEGIN
    SELECT id INTO cat_soccer FROM public.categories WHERE name = 'Football';
    SELECT id INTO cat_basketball FROM public.categories WHERE name = 'Basketball';

    -- Football Legends
    INSERT INTO public.players (category_id, name, team, image_url, stats, description, is_active) VALUES
    (cat_soccer, 'Lionel Messi', 'Inter Miami / Argentina', 'https://upload.wikimedia.org/wikipedia/commons/c/c1/Lionel_Messi_20180626.jpg', 
    '{"Goals": "859", "Assists": "407", "Ballon d''Or": "8", "World Cup": "1", "UCL": "4", "Total Trophies": "46"}', 
    'The magician from Rosario with the most trophies in history.', true),

    (cat_soccer, 'Cristiano Ronaldo', 'Al Nassr / Portugal', 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Cristiano_Ronaldo_2018.jpg',
    '{"Goals": "910+", "Ballon d''Or": "5", "UCL": "5", "Intl Goals": "143 (Record)", "Total Trophies": "34"}',
    'The all-time top goalscorer and relentless competitor.', true);

    -- Basketball Legends
    INSERT INTO public.players (category_id, name, team, image_url, stats, description, is_active) VALUES
    (cat_basketball, 'Michael Jordan', 'Chicago Bulls (Legend)', 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Michael_Jordan_in_Lipofsky.jpg', 
    '{"Points": "32,292", "NBA Championships": "6", "MVP": "5", "Finals MVP": "6", "Scoring Titles": "10"}', 
    'The greatest competitor in NBA history. 6-0 in Finals.', false),

    (cat_basketball, 'LeBron James', 'Lakers / USA', 'https://upload.wikimedia.org/wikipedia/commons/c/cf/LeBron_James_crop_2020.jpg',
    '{"Points": "40,000+ (Record)", "NBA Championships": "4", "MVP": "4", "Finals MVP": "4", "All-Star": "20+"}',
    'The Chosen One with unmatchable longevity and all-around impact.', true);
END $$;
