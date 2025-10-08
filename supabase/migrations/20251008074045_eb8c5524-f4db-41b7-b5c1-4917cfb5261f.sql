-- Reorder columns in clients table to have business_name before name
-- We need to recreate the table with the new column order

-- Create new table with desired column order
CREATE TABLE public.clients_new (
  id text PRIMARY KEY,
  business_name text,
  name text NOT NULL,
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

-- Copy all data from old table to new table
INSERT INTO public.clients_new (
  id, business_name, name, phone, email, company, source, status, 
  priority, tags, next_follow_up, notes, created_date, last_contacted_date
)
SELECT 
  id, business_name, name, phone, email, company, source, status,
  priority, tags, next_follow_up, notes, created_date, last_contacted_date
FROM public.clients;

-- Drop old table
DROP TABLE public.clients;

-- Rename new table to original name
ALTER TABLE public.clients_new RENAME TO clients;

-- Enable RLS
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Recreate RLS policies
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