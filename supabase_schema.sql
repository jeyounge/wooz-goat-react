-- Categories
CREATE TABLE public.categories (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    name text NOT NULL,
    icon text, -- Emoji or URL
    bg_color text -- CSS color class or hex
);

-- Players
CREATE TABLE public.players (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    name text NOT NULL,
    team text, -- Current Team or "Legend"
    image_url text, 
    stats jsonb, -- Key-Value stats e.g. {"Goals": 800, "Ballon d'Or": 7}
    description text,
    is_active boolean DEFAULT false, -- True if currently playing
    created_at timestamptz DEFAULT now()
);

-- Votes
CREATE TABLE public.votes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    pick_1 uuid REFERENCES public.players(id), -- 1st place (5 pts)
    pick_2 uuid REFERENCES public.players(id), -- 2nd place (3 pts)
    pick_3 uuid REFERENCES public.players(id), -- 3rd place (1 pt)
    ip_address text,
    created_at timestamptz DEFAULT now()
);

-- Comments
CREATE TABLE public.comments (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    category_id uuid REFERENCES public.categories(id),
    player_id uuid REFERENCES public.players(id), -- Optional (null for general category chat)
    nickname text NOT NULL,
    password text, -- Simple password for edit/delete
    content text NOT NULL,
    created_at timestamptz DEFAULT now()
);

-- RLS Policies (Allow Public Read/Write for MVP)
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
('Soccer', '⚽', 'bg-gradient-to-br from-green-500 to-green-700'),
('Basketball', '🏀', 'bg-gradient-to-br from-orange-500 to-orange-700');

-- Seed Players
DO $$
DECLARE
    cat_soccer uuid;
    cat_basketball uuid;
BEGIN
    SELECT id INTO cat_soccer FROM public.categories WHERE name = 'Soccer';
    SELECT id INTO cat_basketball FROM public.categories WHERE name = 'Basketball';

    -- Soccer Legends (Stats as of May 2025)
    INSERT INTO public.players (category_id, name, team, image_url, stats, description, is_active) VALUES
    (cat_soccer, 'Lionel Messi', 'Inter Miami / Argentina', 'https://example.com/messi.jpg', 
    '{"Goals": "859", "Assists": "407", "Ballon d''Or": "8", "World Cup": "1", "UCL": "4", "Total Trophies": "46"}', 
    'The magician from Rosario with the most trophies in history.', true),

    (cat_soccer, 'Cristiano Ronaldo', 'Al Nassr / Portugal', 'https://example.com/ronaldo.jpg',
    '{"Goals": "910+", "Ballon d''Or": "5", "UCL": "5", "Intl Goals": "143 (Record)", "Total Trophies": "34"}',
    'The all-time top goalscorer and relentless competitor.', true);

    -- Basketball Legends
    INSERT INTO public.players (category_id, name, team, image_url, stats, description, is_active) VALUES
    (cat_basketball, 'Michael Jordan', 'Chicago Bulls (Legend)', 'https://example.com/jordan.jpg', 
    '{"Points": "32,292", "NBA Championships": "6", "MVP": "5", "Finals MVP": "6", "Scoring Titles": "10"}', 
    'The greatest competitor in NBA history. 6-0 in Finals.', false),

    (cat_basketball, 'LeBron James', 'Lakers / USA', 'https://example.com/lebron.jpg',
    '{"Points": "40,000+ (Record)", "NBA Championships": "4", "MVP": "4", "Finals MVP": "4", "All-Star": "20+"}',
    'The Chosen One with unmatchable longevity and all-around impact.', true);
END $$;
