grant delete on public.friendships to authenticated;

create policy remove_friendship on public.friendships
for delete to authenticated
using (
  status = 'accepted'
  and (select auth.uid()) in (user_id, friend_id)
);
