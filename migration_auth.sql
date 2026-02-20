-- 1. Add user_id column to votes table
ALTER TABLE public.votes ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id);

-- 2. Add Index for fast lookup (instead of Unique Constraint)
-- This allows future scalability (e.g. multiple votes with paid tickets)
-- Application logic will enforce "1 vote limit" for now.
CREATE INDEX IF NOT EXISTS idx_votes_user_category ON public.votes(user_id, category_id);

-- 3. Update RLS Policies for Votes table
DROP POLICY IF EXISTS "Anon insert votes" ON public.votes;

-- Only authenticated users can vote
CREATE POLICY "Authenticated users can vote" 
ON public.votes FOR INSERT 
TO authenticated 
WITH CHECK (auth.uid() = user_id);

-- Note: We are NOT adding a UNIQUE constraint, to allow for future Business Model (BM) features
-- like purchasing extra voting tickets.
