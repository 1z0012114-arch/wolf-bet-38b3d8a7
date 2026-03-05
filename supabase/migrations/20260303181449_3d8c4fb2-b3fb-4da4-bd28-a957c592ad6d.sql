
-- Cache table for match analysis results
CREATE TABLE public.match_analysis_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_key TEXT NOT NULL UNIQUE,
  team1 TEXT NOT NULL,
  team2 TEXT NOT NULL,
  lang TEXT NOT NULL DEFAULT 'en',
  analysis JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Index for fast lookup
CREATE INDEX idx_match_analysis_cache_key ON public.match_analysis_cache (match_key);

-- Index for cleanup of old entries
CREATE INDEX idx_match_analysis_cache_created ON public.match_analysis_cache (created_at);

-- Enable RLS
ALTER TABLE public.match_analysis_cache ENABLE ROW LEVEL SECURITY;

-- Allow anonymous read access (cache is public data)
CREATE POLICY "Anyone can read cache" ON public.match_analysis_cache FOR SELECT USING (true);

-- Allow edge functions to insert/update via service role (no user policy needed for insert)
CREATE POLICY "Service role can manage cache" ON public.match_analysis_cache FOR ALL USING (true) WITH CHECK (true);
