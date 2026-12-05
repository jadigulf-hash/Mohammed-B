-- بريد المشرفين المعتمدين: أي حساب يُنشأ بأحد هذه العناوين يصبح مشرفًا تلقائيًا
create table private.admin_emails (email text primary key);
insert into private.admin_emails values ('jadigulf@gmail.com');

create or replace function private.promote_admin()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select 1 from private.admin_emails where lower(email) = lower(new.email)) then
    insert into public.admins(user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end $$;

create trigger on_auth_user_promote_admin
  after insert on auth.users for each row execute function private.promote_admin();
