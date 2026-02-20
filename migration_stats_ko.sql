-- 1. Add stat_template (Column)
ALTER TABLE public.categories ADD COLUMN IF NOT EXISTS stat_template jsonb;

-- 2. Update Categories (Korean Templates)
-- Football: 골, 어시스트, 발롱도르, 월드컵, 챔스, 총 트로피
UPDATE public.categories 
SET stat_template = '["골", "어시스트", "발롱도르", "월드컵 우승", "챔스 우승", "총 트로피"]'::jsonb 
WHERE name = 'Football';

-- Basketball: 득점, 리바운드, 어시스트, 우승, MVP, 파이널 MVP
UPDATE public.categories 
SET stat_template = '["득점", "리바운드", "어시스트", "NBA 우승", "정규 MVP", "파이널 MVP", "올스타"]'::jsonb 
WHERE name = 'Basketball';

-- 3. Update Players Data (Overwrite with Korean Keys)
-- Lionel Messi
UPDATE public.players
SET stats = '{"골": "859", "어시스트": "407", "발롱도르": "8", "월드컵 우승": "1", "챔스 우승": "4", "총 트로피": "46"}'::jsonb
WHERE name = 'Lionel Messi';

-- Cristiano Ronaldo (월드컵 0 명시)
UPDATE public.players
SET stats = '{"골": "910+", "발롱도르": "5", "챔스 우승": "5", "월드컵 우승": "0", "A매치 골": "143 (역대 1위)", "총 트로피": "34"}'::jsonb
WHERE name = 'Cristiano Ronaldo';

-- Michael Jordan
UPDATE public.players
SET stats = '{"득점": "32,292", "NBA 우승": "6", "정규 MVP": "5", "파이널 MVP": "6", "득점왕": "10", "올스타": "14", "리바운드": "6,672", "어시스트": "5,633"}'::jsonb
WHERE name = 'Michael Jordan';

-- LeBron James
UPDATE public.players
SET stats = '{"득점": "40,000+ (역대 1위)", "NBA 우승": "4", "정규 MVP": "4", "파이널 MVP": "4", "올스타": "20회", "리바운드": "11,000+", "어시스트": "11,000+"}'::jsonb
WHERE name = 'LeBron James';
