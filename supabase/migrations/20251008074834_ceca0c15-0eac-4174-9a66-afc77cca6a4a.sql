-- Drop existing table and recreate with business_name as first column
DROP TABLE IF EXISTS public.clients CASCADE;

-- Create clients table with business_name as the first column
CREATE TABLE public.clients (
  business_name text,
  name text NOT NULL,
  id text PRIMARY KEY DEFAULT gen_random_uuid()::text,
  phone text NOT NULL,
  email text,
  company text,
  source text,
  status text DEFAULT 'interested'::text,
  priority text DEFAULT 'warm'::text,
  tags text[] DEFAULT '{}'::text[],
  next_follow_up timestamp with time zone,
  notes jsonb DEFAULT '[]'::jsonb,
  created_date timestamp without time zone DEFAULT now(),
  last_contacted_date timestamp without time zone
);

-- Enable RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Anyone can read clients" 
ON public.clients 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can insert clients" 
ON public.clients 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update clients" 
ON public.clients 
FOR UPDATE 
USING (true)
WITH CHECK (true);

CREATE POLICY "Anyone can delete clients" 
ON public.clients 
FOR DELETE 
USING (true);