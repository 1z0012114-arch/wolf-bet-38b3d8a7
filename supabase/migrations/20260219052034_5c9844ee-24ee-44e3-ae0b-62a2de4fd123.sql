
-- Change default attempts to 10
ALTER TABLE public.sessions ALTER COLUMN attempts_remaining SET DEFAULT 10;

-- Add last_reset_at column for daily reset tracking
ALTER TABLE public.sessions ADD COLUMN last_reset_at timestamp with time zone NOT NULL DEFAULT now();

-- Update existing sessions to 10 attempts
UPDATE public.sessions SET attempts_remaining = 10 WHERE attempts_remaining > 10;
