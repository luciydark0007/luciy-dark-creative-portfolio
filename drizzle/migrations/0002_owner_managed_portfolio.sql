CREATE TYPE public.app_role AS ENUM ('owner');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read their own roles"
  ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

INSERT INTO public.user_roles (user_id, role)
VALUES ('4d56b833-2709-45f6-8a84-b9f7961a87d9', 'owner');

CREATE TABLE public.portfolio_projects (
  id text PRIMARY KEY,
  category text NOT NULL,
  title text NOT NULL,
  image_url text,
  gradient text NOT NULL,
  description text,
  sort_order integer NOT NULL
);

GRANT SELECT ON public.portfolio_projects TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.portfolio_projects TO authenticated;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view public portfolio projects"
  ON public.portfolio_projects FOR SELECT TO anon, authenticated
  USING (true);
CREATE POLICY "Owner can add portfolio projects"
  ON public.portfolio_projects FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owner can update portfolio projects"
  ON public.portfolio_projects FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'owner'))
  WITH CHECK (public.has_role(auth.uid(), 'owner'));
CREATE POLICY "Owner can delete portfolio projects"
  ON public.portfolio_projects FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'owner'));

WITH project_categories(category_index, category) AS (
  VALUES
    (0, 'Logo Design'),
    (1, 'Photo Editing'),
    (2, 'Social Media Posts'),
    (3, 'Advertisement Design')
), project_gradients(gradient_index, gradient) AS (
  VALUES
    (0, 'from-crimson to-violet'),
    (1, 'from-violet to-electric'),
    (2, 'from-electric to-crimson'),
    (3, 'from-crimson via-background to-electric')
)
INSERT INTO public.portfolio_projects (id, category, title, gradient, sort_order)
SELECT
  project_categories.category_index::text || '-' || project_number::text,
  project_categories.category,
  project_categories.category || ' ' || lpad((project_number + 1)::text, 2, '0'),
  project_gradients.gradient,
  project_categories.category_index * 5 + project_number
FROM project_categories
CROSS JOIN generate_series(0, 4) AS project_number
JOIN project_gradients
  ON project_gradients.gradient_index = (project_categories.category_index + project_number) % 4;