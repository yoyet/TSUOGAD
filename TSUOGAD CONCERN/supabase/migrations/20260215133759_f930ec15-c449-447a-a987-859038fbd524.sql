
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

-- Create user_roles table
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create submissions table
CREATE TABLE public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('Student', 'Professor', 'Staff')),
    issues TEXT[] NOT NULL DEFAULT '{}',
    other_concerns TEXT,
    CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- Enable realtime for submissions
ALTER PUBLICATION supabase_realtime ADD TABLE public.submissions;

-- Helper function: is_admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  )
$$;

-- RLS: submissions - anyone can insert
CREATE POLICY "Anyone can submit concerns"
ON public.submissions FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- RLS: submissions - only admin can view
CREATE POLICY "Admin can view submissions"
ON public.submissions FOR SELECT
TO authenticated
USING (public.is_admin());

-- RLS: submissions - only admin can delete
CREATE POLICY "Admin can delete submissions"
ON public.submissions FOR DELETE
TO authenticated
USING (public.is_admin());

-- RLS: user_roles - admin can view
CREATE POLICY "Admin can view roles"
ON public.user_roles FOR SELECT
TO authenticated
USING (public.is_admin());

-- has_role helper
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;
