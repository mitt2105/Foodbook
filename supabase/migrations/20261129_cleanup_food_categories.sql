-- Cleanup migration for an existing FOODBOOK database.
-- Normalize old category names, then remove the obsolete dietary flag.
begin;

update public.eateries
set category = case
  when category = 'Món nước chay' then 'Phở & bún'
  when category like '% chay' then regexp_replace(category, ' chay$', '')
  else category
end
where category like '% chay';

alter table public.eateries
  drop column if exists has_vegetarian_options;

commit;
