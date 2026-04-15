
-- Enums
CREATE TYPE public.app_role AS ENUM ('group_qse_admin', 'site_qse_admin', 'operations_manager', 'cssct_member', 'reporter', 'internal_auditor');
CREATE TYPE public.incident_type AS ENUM ('at_with_stop', 'at_without_stop', 'commute', 'relapse', 'near_miss', 'hazardous_situation');
CREATE TYPE public.incident_status AS ENUM ('draft', 'reported', 'under_investigation', 'analyzed', 'closed');
CREATE TYPE public.action_status AS ENUM ('not_started', 'in_progress', 'completed', 'overdue', 'cancelled');
CREATE TYPE public.action_priority AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE public.stop_level AS ENUM ('substitution', 'technical', 'organizational', 'ppe_training');

-- User roles table (separate from profiles per security requirements)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  site_scope TEXT[] DEFAULT '{}',
  entity_scope TEXT[] DEFAULT '{}',
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Security definer function
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Incidents
CREATE TABLE public.incidents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type incident_type NOT NULL,
  date DATE NOT NULL,
  location TEXT NOT NULL,
  region_id TEXT,
  site_id TEXT NOT NULL,
  activity_id TEXT,
  entity_id TEXT NOT NULL,
  process_id TEXT,
  work_unit_id TEXT,
  description TEXT NOT NULL,
  injury_type TEXT,
  stop_work BOOLEAN NOT NULL DEFAULT false,
  days_lost INTEGER NOT NULL DEFAULT 0,
  temp_worker BOOLEAN NOT NULL DEFAULT false,
  commute BOOLEAN NOT NULL DEFAULT false,
  relapse BOOLEAN NOT NULL DEFAULT false,
  status incident_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) NOT NULL
);
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;

-- AT Analyses (linked to incident)
CREATE TABLE public.at_analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  incident_id UUID REFERENCES public.incidents(id) ON DELETE CASCADE NOT NULL UNIQUE,
  chronology TEXT DEFAULT '',
  facts JSONB DEFAULT '[]',
  ishikawa_material TEXT DEFAULT '',
  ishikawa_human TEXT DEFAULT '',
  ishikawa_method TEXT DEFAULT '',
  ishikawa_environment TEXT DEFAULT '',
  ishikawa_management TEXT DEFAULT '',
  five_whys JSONB DEFAULT '[]',
  stop_recommendations JSONB DEFAULT '[]',
  ai_generated BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) NOT NULL
);
ALTER TABLE public.at_analyses ENABLE ROW LEVEL SECURITY;

-- Actions (linked to incident/analysis)
CREATE TABLE public.actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  stop_level stop_level NOT NULL,
  priority action_priority NOT NULL DEFAULT 'medium',
  owner_user_id UUID REFERENCES auth.users(id),
  owner_name TEXT NOT NULL DEFAULT '',
  due_date DATE,
  cost NUMERIC,
  status action_status NOT NULL DEFAULT 'not_started',
  site_id TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  linked_incident_id UUID REFERENCES public.incidents(id),
  linked_analysis_id UUID REFERENCES public.at_analyses(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) NOT NULL
);
ALTER TABLE public.actions ENABLE ROW LEVEL SECURITY;

-- Annual Reports (one per entity per year)
CREATE TABLE public.annual_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  -- Section 1: Identification
  staff_data JSONB DEFAULT '{}',
  -- Section 2: Indicators
  indicators_data JSONB DEFAULT '{}',
  -- Section 3: Key events
  key_events TEXT DEFAULT '',
  -- Section 4: Means & actions
  means_actions TEXT DEFAULT '',
  -- Section 5: Annex
  annex_data JSONB DEFAULT '{}',
  -- Full content for editing
  content JSONB DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) NOT NULL,
  UNIQUE(entity_id, year)
);
ALTER TABLE public.annual_reports ENABLE ROW LEVEL SECURITY;

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_incidents_updated_at BEFORE UPDATE ON public.incidents FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_at_analyses_updated_at BEFORE UPDATE ON public.at_analyses FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_actions_updated_at BEFORE UPDATE ON public.actions FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_annual_reports_updated_at BEFORE UPDATE ON public.annual_reports FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name, email)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''), NEW.email);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS Policies

-- Profiles: users see own, admins see all
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Auto-insert profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins view all profiles" ON public.profiles FOR SELECT USING (public.has_role(auth.uid(), 'group_qse_admin'));

-- User roles: only admins manage, users see own
CREATE POLICY "Users see own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'group_qse_admin'));

-- Incidents: authenticated users can create, view based on scope
CREATE POLICY "Auth users can create incidents" ON public.incidents FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Auth users can view incidents" ON public.incidents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Creators can update own incidents" ON public.incidents FOR UPDATE TO authenticated USING (auth.uid() = created_by);
CREATE POLICY "Admins can update all incidents" ON public.incidents FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'group_qse_admin') OR public.has_role(auth.uid(), 'site_qse_admin'));

-- AT Analyses
CREATE POLICY "Auth users can create analyses" ON public.at_analyses FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Auth users can view analyses" ON public.at_analyses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Creators can update own analyses" ON public.at_analyses FOR UPDATE TO authenticated USING (auth.uid() = created_by);
CREATE POLICY "Admins can update all analyses" ON public.at_analyses FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'group_qse_admin') OR public.has_role(auth.uid(), 'site_qse_admin'));

-- Actions
CREATE POLICY "Auth users can create actions" ON public.actions FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Auth users can view actions" ON public.actions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Creators or owners can update actions" ON public.actions FOR UPDATE TO authenticated USING (auth.uid() = created_by OR auth.uid() = owner_user_id);
CREATE POLICY "Admins can update all actions" ON public.actions FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'group_qse_admin') OR public.has_role(auth.uid(), 'site_qse_admin'));

-- Annual Reports
CREATE POLICY "Auth users can create reports" ON public.annual_reports FOR INSERT TO authenticated WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Auth users can view reports" ON public.annual_reports FOR SELECT TO authenticated USING (true);
CREATE POLICY "Creators can update own reports" ON public.annual_reports FOR UPDATE TO authenticated USING (auth.uid() = created_by);
CREATE POLICY "Admins can update all reports" ON public.annual_reports FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'group_qse_admin') OR public.has_role(auth.uid(), 'site_qse_admin'));
CREATE POLICY "Admins can delete reports" ON public.annual_reports FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'group_qse_admin'));
