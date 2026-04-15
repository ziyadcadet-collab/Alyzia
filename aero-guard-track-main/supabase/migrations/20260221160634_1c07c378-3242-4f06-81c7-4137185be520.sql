-- Allow creators and admins to delete incidents
CREATE POLICY "Creators can delete own incidents"
ON public.incidents
FOR DELETE
USING (auth.uid() = created_by);

CREATE POLICY "Admins can delete all incidents"
ON public.incidents
FOR DELETE
USING (has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role));
