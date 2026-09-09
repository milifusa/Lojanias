create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

insert into storage.buckets (id, name, public)
values ('catalog-media', 'catalog-media', true)
on conflict (id) do nothing;

create policy "Catalog media is public"
on storage.objects for select
using (bucket_id = 'catalog-media');

create policy "Admins upload catalog media"
on storage.objects for insert
with check (bucket_id = 'catalog-media' and public.is_admin());

create policy "Admins update catalog media"
on storage.objects for update
using (bucket_id = 'catalog-media' and public.is_admin());

create policy "Admins delete catalog media"
on storage.objects for delete
using (bucket_id = 'catalog-media' and public.is_admin());
