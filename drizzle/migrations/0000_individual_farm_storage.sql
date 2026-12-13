CREATE TABLE public.profiles (id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, display_name text NOT NULL DEFAULT '', avatar_url text NOT NULL DEFAULT '', preferences jsonb NOT NULL DEFAULT '{}'::jsonb);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated; GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY profile_read ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY profile_insert ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (select auth.uid()));
CREATE POLICY profile_update ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));
CREATE FUNCTION public.create_player_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.profiles(id, display_name, avatar_url) VALUES (NEW.id, coalesce(NEW.raw_user_meta_data->>'full_name',''), coalesce(NEW.raw_user_meta_data->>'avatar_url','')); RETURN NEW; END $$;
CREATE TRIGGER create_player_profile AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_player_profile();
CREATE TABLE public.farm_saves (user_id uuid PRIMARY KEY, snapshot jsonb NOT NULL, revision bigint NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.farm_saves TO authenticated; GRANT ALL ON public.farm_saves TO service_role;
ALTER TABLE public.farm_saves ENABLE ROW LEVEL SECURITY;
CREATE POLICY farm_read ON public.farm_saves FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE TABLE public.farm_animals (user_id uuid NOT NULL, animal_id text NOT NULL, species text NOT NULL, started_at bigint NOT NULL DEFAULT 0, ready_at bigint NOT NULL DEFAULT 0, collected_at bigint NOT NULL DEFAULT 0, quantity integer NOT NULL DEFAULT 1, PRIMARY KEY(user_id,animal_id));
GRANT SELECT ON public.farm_animals TO authenticated; GRANT ALL ON public.farm_animals TO service_role;
ALTER TABLE public.farm_animals ENABLE ROW LEVEL SECURITY;
CREATE POLICY animals_read ON public.farm_animals FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE TABLE public.legacy_farm_backups (user_id uuid PRIMARY KEY, snapshot jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.legacy_farm_backups TO authenticated; GRANT ALL ON public.legacy_farm_backups TO service_role;
ALTER TABLE public.legacy_farm_backups ENABLE ROW LEVEL SECURITY;
CREATE POLICY backup_read ON public.legacy_farm_backups FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE FUNCTION public.commit_farm(p_user_id uuid, p_expected bigint, p_snapshot jsonb) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ DECLARE a jsonb; BEGIN
 UPDATE public.farm_saves SET snapshot = p_snapshot, revision = p_expected + 1, updated_at = now() WHERE user_id = p_user_id AND revision = p_expected;
 IF NOT FOUND THEN RETURN false; END IF;
 FOR a IN SELECT * FROM jsonb_array_elements(p_snapshot->'animals') LOOP
 INSERT INTO public.farm_animals(user_id,animal_id,species,started_at,ready_at,collected_at,quantity) VALUES (p_user_id,a->>'id',a->>'species',(a->>'startedAt')::bigint,(a->>'readyAt')::bigint,(a->>'collectedAt')::bigint,(a->>'quantity')::integer)
 ON CONFLICT(user_id,animal_id) DO UPDATE SET started_at=EXCLUDED.started_at,ready_at=EXCLUDED.ready_at,collected_at=EXCLUDED.collected_at,quantity=EXCLUDED.quantity;
 END LOOP;
 RETURN true; END $$;
REVOKE ALL ON FUNCTION public.commit_farm(uuid,bigint,jsonb) FROM public,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.commit_farm(uuid,bigint,jsonb) TO service_role;