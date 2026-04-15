
-- Add proofs column to papripact_measures
ALTER TABLE public.papripact_measures ADD COLUMN proofs text[] NOT NULL DEFAULT '{}'::text[];

-- Create storage bucket for papripact proofs
INSERT INTO storage.buckets (id, name, public) VALUES ('papripact-proofs', 'papripact-proofs', true);

-- Storage policies
CREATE POLICY "Anyone can view papripact proofs"
ON storage.objects FOR SELECT
USING (bucket_id = 'papripact-proofs');

CREATE POLICY "Auth users can upload papripact proofs"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'papripact-proofs' AND auth.uid() IS NOT NULL);

CREATE POLICY "Auth users can delete own papripact proofs"
ON storage.objects FOR DELETE
USING (bucket_id = 'papripact-proofs' AND auth.uid() IS NOT NULL);
