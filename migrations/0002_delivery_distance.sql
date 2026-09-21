-- Distance-based delivery pricing.
-- Shop coordinates: 11°46'54.2"N 77°56'02.0"E

alter table store_settings add column shop_lat real not null default 11.781722;
alter table store_settings add column shop_lng real not null default 77.933889;
alter table store_settings add column rate_per_km real not null default 6;
alter table store_settings add column min_delivery_fee real not null default 6;
alter table store_settings add column max_distance_km real not null default 5;
-- 1.0 keeps the straight-line figure; raise it to approximate road distance.
alter table store_settings add column road_factor real not null default 1.0;

alter table orders add column distance_km real;
