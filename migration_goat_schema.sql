-- 1. Add 'position' column to players table
ALTER TABLE public.players 
ADD COLUMN IF NOT EXISTS position text CHECK (position IN ('FW', 'MF', 'DF', 'GK'));

-- 2. Update Categories: Define standardized stat template for Football
-- Separating 'common' stats and 'position' specific stats keys
UPDATE public.categories 
SET stat_template = '{
  "common": ["Matches", "Goals", "Assists", "Ballon d''Or", "World Cup", "UCL", "League Titles", "Total Trophies"],
  "positions": {
    "FW": ["GPG (Goals Per Game)", "Big Chances Created", "Shot Accuracy (%)"],
    "MF": ["Key Passes", "Pass Success (%)", "Interceptions", "Dribble Success (%)"],
    "DF": ["Clean Sheets", "Tackle Success (%)", "Aerial Duels Won (%)", "Interceptions"],
    "GK": ["Clean Sheets", "Save Rate (%)", "PK Save Rate (%)", "Goals Conceded"]
  }
}'::jsonb 
WHERE name = 'Football'; -- Note: Ensure case-sensitivity matches your DB ("Football" vs "Soccer" - defined as "Soccer" in seed but name might be "Football" from previous migration. Checking valid names...)

-- Correction: Based on previous logs, the category name is 'Soccer' in seed but renamed to 'Football' in migration_stats.sql? 
-- migration_stats.sql line 7 says: WHERE name = 'Football'. So I will use 'Football'.

-- 3. Migrate Existing Legends Data
-- Lionel Messi (FW)
UPDATE public.players
SET 
  position = 'FW',
  stats = '{
    "Matches": 1085,
    "Goals": 850,
    "Assists": 379,
    "Ballon d''Or": 8,
    "World Cup": 1,
    "UCL": 4,
    "League Titles": 12,
    "Total Trophies": 44,
    "GPG (Goals Per Game)": 0.78,
    "Big Chances Created": 350,
    "Shot Accuracy (%)": 48
  }'::jsonb
WHERE name = 'Lionel Messi';

-- Cristiano Ronaldo (FW)
UPDATE public.players
SET 
  position = 'FW',
  stats = '{
    "Matches": 1200,
    "Goals": 900,
    "Assists": 250,
    "Ballon d''Or": 5,
    "World Cup": 0,
    "UCL": 5,
    "League Titles": 7,
    "Total Trophies": 35,
    "GPG (Goals Per Game)": 0.75,
    "Big Chances Created": 200,
    "Shot Accuracy (%)": 45
  }'::jsonb
WHERE name = 'Cristiano Ronaldo';

-- 4. Future Proofing: Set default position for others if needed
-- UPDATE public.players SET position = 'FW' WHERE category_id = (SELECT id FROM categories WHERE name = 'Football') AND position IS NULL;
