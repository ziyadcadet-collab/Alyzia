-- Allow creators to delete their own actions
CREATE POLICY "Creators can delete own actions"
ON public.actions
FOR DELETE
USING (auth.uid() = created_by);

-- Allow admins to delete any action
CREATE POLICY "Admins can delete all actions"
ON public.actions
FOR DELETE
USING (has_role(auth.uid(), 'group_qse_admin') OR has_role(auth.uid(), 'site_qse_admin'));