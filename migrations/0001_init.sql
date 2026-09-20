-- TM Sons Store — D1 (SQLite) schema
-- Apply with: wrangler d1 migrations apply tmsons --remote

create table if not exists products (
  id            text primary key,
  name          text not null,
  tamil_name    text,
  brand         text,
  description   text,
  image_url     text,
  category_id   text not null,
  variants      text not null default '[]',
  tags          text not null default '[]',
  is_available  integer not null default 1,
  is_bestseller integer not null default 0,
  created_at    text not null default (datetime('now'))
);

create index if not exists products_category_idx on products (category_id);

create table if not exists orders (
  id             text primary key,
  items          text not null,
  customer       text not null,
  slot           text not null,
  payment_method text not null check (payment_method in ('COD', 'UPI')),
  item_total     real not null,
  delivery_fee   real not null,
  grand_total    real not null,
  status         text not null default 'placed'
                 check (status in ('placed', 'packed', 'out_for_delivery', 'delivered', 'cancelled')),
  note           text,
  created_at     text not null default (datetime('now')),
  updated_at     text not null default (datetime('now'))
);

create index if not exists orders_created_at_idx on orders (created_at desc);

create table if not exists store_settings (
  id                  integer primary key check (id = 1),
  is_open             integer not null default 1,
  delivery_fee        real not null default 30,
  min_order_value     real not null default 500,
  free_delivery_above real not null default 1000,
  service_pincodes    text not null default '["636453"]',
  upi_id              text not null default ''
);

insert or ignore into store_settings (id) values (1);
