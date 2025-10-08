-- Ensure RLS is enabled on clients table
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "Allow all operations for anonymous users" ON public.clients;

-- Create proper RLS policies for authenticated and anonymous access
CREATE POLICY "Anyone can read clients"
ON public.clients
FOR SELECT
TO public
USING (true);

CREATE POLICY "Anyone can insert clients"
ON public.clients
FOR INSERT
TO public
WITH CHECK (true);

CREATE POLICY "Anyone can update clients"
ON public.clients
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);

CREATE POLICY "Anyone can delete clients"
ON public.clients
FOR DELETE
TO public
USING (true);