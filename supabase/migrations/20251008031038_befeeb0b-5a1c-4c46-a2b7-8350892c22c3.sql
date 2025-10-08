-- Add missing columns to clients table
ALTER TABLE public.clients 
ADD COLUMN IF NOT EXISTS source TEXT,
ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS next_follow_up TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS business_name TEXT;

-- Rename company to match if needed (keeping both for compatibility)
UPDATE public.clients SET business_name = company WHERE business_name IS NULL AND company IS NOT NULL;

-- Update default values
ALTER TABLE public.clients 
ALTER COLUMN status SET DEFAULT 'interested',
ALTER COLUMN priority SET DEFAULT 'warm';