-- O Auth pode gravar os metadados em uma etapa posterior à troca do login.
create trigger sync_display_name after update of raw_user_meta_data on auth.users
 for each row when ((new.raw_user_meta_data->>'display_name') is distinct from (old.raw_user_meta_data->>'display_name'))
 execute function private.sync_login();
