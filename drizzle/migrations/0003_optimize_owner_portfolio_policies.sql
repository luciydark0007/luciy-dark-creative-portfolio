DROP POLICY "Users can read their own roles" ON public.user_roles;
CREATE POLICY "Users can read their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

DROP POLICY "Owner can add portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Owner can add portfolio projects"
  ON public.portfolio_projects FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'owner')));

DROP POLICY "Owner can update portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Owner can update portfolio projects"
  ON public.portfolio_projects FOR UPDATE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'owner')))
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'owner')));

DROP POLICY "Owner can delete portfolio projects" ON public.portfolio_projects;
CREATE POLICY "Owner can delete portfolio projects"
  ON public.portfolio_projects FOR DELETE TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'owner')));