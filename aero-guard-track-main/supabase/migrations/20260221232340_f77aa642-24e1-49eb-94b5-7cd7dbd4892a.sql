
-- Add SST categorization fields to incidents table
ALTER TABLE public.incidents
  ADD COLUMN injury_nature text NULL,
  ADD COLUMN injury_nature_other text NULL,
  ADD COLUMN body_parts text[] NULL DEFAULT '{}',
  ADD COLUMN body_parts_other text NULL,
  ADD COLUMN mechanism text NULL,
  ADD COLUMN mechanism_other text NULL;
