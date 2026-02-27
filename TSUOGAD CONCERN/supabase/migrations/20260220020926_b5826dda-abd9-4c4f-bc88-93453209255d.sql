ALTER TABLE public.submissions DROP CONSTRAINT submissions_role_check;
ALTER TABLE public.submissions ADD CONSTRAINT submissions_role_check CHECK (role IN ('Student', 'Teaching', 'Non-Teaching'));