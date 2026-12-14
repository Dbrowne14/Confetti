-- Confetti: circle colours come from a five-colour palette (Phase 7.5).
--
-- Palette (packages/core/src/palette.ts):
--   Red #c0492f · Navy #2e4a6b · Sage #6e9e6a · Amber #e0a33c · Lavender #bfa8e8
--
-- What it does
--   1. Rewrites every circle colour that isn't in the palette to the nearest
--      palette colour by hue. Black, white and greys (no hue) become Navy.
--      This is the same rule the apps use to display older colours
--      (toPaletteColour), so nothing on screen changes when it runs.
--   2. Adds a CHECK so circles can only hold a palette colour from now on.
--
-- Only circles.colour changes; no rows are deleted. All in one transaction:
-- if anything fails, nothing changes.
--
-- Preview before running (read-only):
--   select name, colour from public.circles
--   where lower(colour) not in ('#c0492f','#2e4a6b','#6e9e6a','#e0a33c','#bfa8e8');
--
-- Verify after running: the preview query returns no rows, and
--   select conname from pg_constraint where conname = 'circles_colour_palette';
-- returns one row.

begin;

-- Hue in degrees (0–360) of '#rrggbb', or null when it has no meaningful
-- hue (chroma under 0.08). Temporary: gone when the session ends.
create function pg_temp.confetti_hue(hex text) returns numeric
language plpgsql immutable as $$
declare
  r numeric := ('x' || substr(hex, 2, 2))::bit(8)::int / 255.0;
  g numeric := ('x' || substr(hex, 4, 2))::bit(8)::int / 255.0;
  b numeric := ('x' || substr(hex, 6, 2))::bit(8)::int / 255.0;
  mx numeric := greatest(r, g, b);
  c numeric := greatest(r, g, b) - least(r, g, b);
  h numeric;
begin
  if c < 0.08 then
    return null;
  end if;
  if mx = r then
    h := mod((g - b) / c, 6);
  elsif mx = g then
    h := (b - r) / c + 2;
  else
    h := (r - g) / c + 4;
  end if;
  return mod(h * 60 + 360, 360);
end;
$$;

create function pg_temp.confetti_palette_colour(hex text) returns text
language plpgsql immutable as $$
declare
  palette text[] := array['#c0492f', '#2e4a6b', '#6e9e6a', '#e0a33c', '#bfa8e8'];
  hue numeric := pg_temp.confetti_hue(lower(hex));
  result text;
begin
  if lower(hex) = any (palette) then
    return lower(hex);
  end if;
  if hue is null then
    return '#2e4a6b'; -- Navy
  end if;
  -- Nearest by hue around the colour wheel; ties go to the earlier colour.
  select p.colour into result
  from unnest(palette) with ordinality as p(colour, position)
  order by least(
             abs(hue - pg_temp.confetti_hue(p.colour)),
             360 - abs(hue - pg_temp.confetti_hue(p.colour))
           ),
           p.position
  limit 1;
  return result;
end;
$$;

update public.circles
set colour = pg_temp.confetti_palette_colour(colour)
where colour is distinct from pg_temp.confetti_palette_colour(colour);

alter table public.circles
  add constraint circles_colour_palette
  check (colour in ('#c0492f', '#2e4a6b', '#6e9e6a', '#e0a33c', '#bfa8e8'));

drop function pg_temp.confetti_palette_colour(text);
drop function pg_temp.confetti_hue(text);

commit;
