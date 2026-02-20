-- 1. Add stat_template column to categories
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS stat_template jsonb;

-- 2. Update Soccer Template (Standardized Keys)
UPDATE public.categories 
SET stat_template = '["Goals", "Assists", "Ballon d''Or", "World Cup", "UCL", "Total Trophies"]'::jsonb 
WHERE name = 'Football';

-- 3. Update Basketball Template (Standardized Keys)
UPDATE public.categories 
SET stat_template = '["Points", "Rebounds", "Assists", "NBA Championships", "MVP", "Finals MVP", "All-Star"]'::jsonb 
WHERE name = 'Basketball';

-- 4. Update Ronaldo's stats to be explicit (Optional - Frontend will handle 0, but explicit is better)
-- Ensure 'World Cup' is 0 if missing
UPDATE public.players
SET stats = stats || '{"World Cup": "0", "UCL": "5"}'::jsonb
WHERE name = 'Cristiano Ronaldo';

-- 5. Update Michael Jordan
UPDATE public.players
SET stats = stats || '{"Rebounds": "6,672", "Assists": "5,633", "All-Star": "14"}'::jsonb
WHERE name = 'Michael Jordan';

-- 6. Update LeBron James
UPDATE public.players
SET stats = stats || '{"Rebounds": "11,000+", "Assists": "11,000+", "All-Star": "20"}'::jsonb
WHERE name = 'LeBron James';
