-- Execute após schema.sql. Mídias destinadas exclusivamente à exibição pública.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('gius-media','gius-media',true,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']) on conflict (id) do nothing;
create policy gius_media_read on storage.objects for select to authenticated using (bucket_id='gius-media' and exists(select 1 from public.memberships m where m.user_id=auth.uid() and m.org_id::text=(storage.foldername(name))[1]));
create policy gius_media_upload on storage.objects for insert to authenticated with check (bucket_id='gius-media' and exists(select 1 from public.memberships m where m.user_id=auth.uid() and m.org_id::text=(storage.foldername(name))[1]));
