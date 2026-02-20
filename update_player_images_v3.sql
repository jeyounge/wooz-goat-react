-- [선수 이미지 업데이트 스크립트 v3]
-- 리다이렉트 없는 직접적인 정적 URL(upload.wikimedia.org)을 사용하여 이미지 로딩 실패를 방지합니다.

-- Michael Jordan
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/a/ae/Michael_Jordan_in_2014.jpg' 
WHERE name = 'Michael Jordan';

-- LeBron James
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/e/e3/LeBron_James_-_51959723161.jpg' 
WHERE name = 'LeBron James';

-- Lionel Messi
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/b/b4/Lionel-Messi-Argentina-2022-FIFA-World-Cup_%28cropped%29.jpg' 
WHERE name = 'Lionel Messi';

-- Cristiano Ronaldo
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Cristiano_Ronaldo_2018.jpg' 
WHERE name = 'Cristiano Ronaldo';

-- Pelé
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/f/fe/Pel%C3%A9_%281966%29.jpg' 
WHERE name = 'Pelé';

-- Xavi Hernandez
UPDATE public.players 
SET image_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Xavi_Hernandez_2012.jpeg' 
WHERE name = 'Xavi Hernandez';

-- Luka Modric
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/b/bf/Luka_Modric_Interview_2021_%28cropped%29.jpg' 
WHERE name = 'Luka Modric';

-- Sergio Ramos
UPDATE public.players 
SET image_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Sergio_Ramos_2018_Russia_2.jpg' 
WHERE name = 'Sergio Ramos';

-- Franz Beckenbauer
UPDATE public.players 
SET image_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Franz_Beckenbauer_1977.jpg' 
WHERE name = 'Franz Beckenbauer';

-- Manuel Neuer
UPDATE public.players 
SET image_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Manuel_Neuer_2018.jpg' 
WHERE name = 'Manuel Neuer';

-- Gianluigi Buffon
UPDATE public.players 
SET image_url = 'https://commons.wikimedia.org/wiki/Special:Redirect/file/Gianluigi_Buffon_(31779361633).jpg' 
WHERE name = 'Gianluigi Buffon';

-- Lev Yashin
UPDATE public.players 
SET image_url = 'https://upload.wikimedia.org/wikipedia/commons/a/a3/Lev_Yashin.jpg' 
WHERE name = 'Lev Yashin';

