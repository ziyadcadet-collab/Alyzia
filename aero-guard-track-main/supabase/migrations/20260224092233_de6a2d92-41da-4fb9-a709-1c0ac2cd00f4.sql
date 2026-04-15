
-- Fix overly permissive RLS on papripact_work_units
DROP POLICY "Auth users can insert work units" ON public.papripact_work_units;
DROP POLICY "Auth users can update work units" ON public.papripact_work_units;
DROP POLICY "Auth users can delete work units" ON public.papripact_work_units;

CREATE POLICY "Auth users can insert work units" ON public.papripact_work_units FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND created_by = auth.uid())
);
CREATE POLICY "Auth users can update work units" ON public.papripact_work_units FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND (created_by = auth.uid() OR has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role)))
);
CREATE POLICY "Auth users can delete work units" ON public.papripact_work_units FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND (created_by = auth.uid() OR has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role)))
);

-- Fix overly permissive RLS on papripact_measures
DROP POLICY "Auth users can insert measures" ON public.papripact_measures;
DROP POLICY "Auth users can update measures" ON public.papripact_measures;
DROP POLICY "Auth users can delete measures" ON public.papripact_measures;

CREATE POLICY "Auth users can insert measures" ON public.papripact_measures FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND created_by = auth.uid())
);
CREATE POLICY "Auth users can update measures" ON public.papripact_measures FOR UPDATE USING (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND (created_by = auth.uid() OR has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role)))
);
CREATE POLICY "Auth users can delete measures" ON public.papripact_measures FOR DELETE USING (
  EXISTS (SELECT 1 FROM public.papripacts WHERE id = papripact_id AND (created_by = auth.uid() OR has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role)))
);
