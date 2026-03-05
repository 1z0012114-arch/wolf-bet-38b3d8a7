
-- Drop the overly permissive policy
DROP POLICY "Service role can manage cache" ON public.match_analysis_cache;

-- Only allow service role to insert (edge functions use service role key)
CREATE POLICY "Service role insert cache" ON public.match_analysis_cache 
FOR INSERT WITH CHECK (current_setting('role') = 'service_role');

CREATE POLICY "Service role delete cache" ON public.match_analysis_cache 
FOR DELETE USING (current_setting('role') = 'service_role');
