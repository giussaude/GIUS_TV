WITH o AS (INSERT INTO public.organizations(name) VALUES ('UPA Rocinha') RETURNING id),
m AS (INSERT INTO public.memberships(org_id,user_id) SELECT id,'c60767f9-4b75-4a16-bff0-d03c88f91698'::uuid FROM o)
INSERT INTO public.channels(org_id,name) SELECT o.id,n FROM o CROSS JOIN (VALUES ('Recepção'),('Corredor'),('Refeitório')) AS t(n);
