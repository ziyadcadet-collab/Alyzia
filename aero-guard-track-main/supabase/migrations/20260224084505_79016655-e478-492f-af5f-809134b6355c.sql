-- Allow creators and admins to delete AT analyses
CREATE POLICY "Creators can delete own analyses"
ON public.at_analyses
FOR DELETE
USING (auth.uid() = created_by);

CREATE POLICY "Admins can delete all analyses"
ON public.at_analyses
FOR DELETE
USING (has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role));
