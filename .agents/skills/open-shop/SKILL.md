---
name: open-shop
description: Turn the sample illustration shop into the owner's own. Fits the name, colors, copy, drawings, products, preorder dates, artist profile, contact details and shipping fee to the artist, connects database and storage, copies the products, preorders, detail pages, pictures, stock, the long home drawing, the gallery and the profile into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their details, asks to fit the site to their shop, connect a database or storage, edit products or 예약 판매 in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
their cart and orders stay in their own browser. This skill makes that sample the
owner's shop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "내 그림 상점에 맞게 바꿔 줘": fit the shop first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Fitted to the business | `src/lib/shop-info.ts` and `src/lib/sample-shop/items.ts` hold the owner's details and products |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds with 0 new products (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_SHOP_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/shop-info.ts`. Note what is filled in, what is blank and what is still a
   placeholder. If the shop is already live, change it in the admin instead of the
   sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, legal details for the footer (대표, 사업자등록번호, 통신판매업 번호), their drawings
   and product photos if they have any, and the admin login ID and password (step 9). Do not
   ask again for what was given. If the owner says to decide or leaves something open,
   keep the sample there and list it at the end. Keep working on what is already known.
3. **Fit the shop to the business.** Change every place in the table below, then open the
   home, the product list, one product, the cart and the order sheet at 1440px and 390px.
   Also open 예약 판매 and check every opening, closing, printing, packing and shipping day.
   No sample name, product or placeholder may remain where the owner gave a real one.
4. **Say what will happen.** A database and a public photo storage will be created, the
   shop copied in, and the site switched to the real shop at the end. The setup message or
   a request to connect is the approval for the remaining steps, migration included: go
   on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Follow `docs/shop-resources.md`: `setup_database`, then
   `setup_storage` with `"public": true`, and run every returned `nextSteps`. Keep
   the existing schema and storage client; do not install a generic scaffold.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the shop.** Run `pnpm seed:catalog`. It uploads the photos and registers the
   categories, products with their detail pages, preorders, options and stock, the long
   drawing with its windows, home sections, the gallery and the artist profile. Preorders written as `days` become real
   dates counted from today, so replace them with `at` before this step. It never overwrites a product the owner edited or a saved home, so fitting
   the shop (step 3) comes before this step.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`, see Deploy step 1 in `AGENTS.md`; the local one in `.env`, without
   `SITE_URL`), `SHOP_NAME`, `SHOP_SHIPPING_FEE` and `SHOP_FREE_SHIPPING_THRESHOLD`
   when the owner gave them, and
   different long random values for `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if
   missing. Keep existing secrets, since changing them signs everyone out. Set the admin
   path with `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
9. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the home, one product and the admin product
    list with what you checked in step 3 (or the sample). Run `pnpm run validate` and
    `pnpm test`, commit, push, publish and open the live site.

## What to change for the business

Use only what the owner gave. Never invent years in business, reviews, awards,
certifications, order counts or remaining quantity. Leave out what is unknown and list it
at the end. Never describe the sample drawings as the owner's work: replace them, or say
they are still samples.

| What | Where |
| --- | --- |
| Name, one-line intro, contact, address, opening hours, business numbers | `src/lib/shop-info.ts`. Header, footer, app name and tab titles follow it. |
| Categories, products, options, prices, detail pages, home sections | `src/lib/sample-shop/items.ts`. Replace the sample products; do not mix them with real ones. |
| The long home drawing | `banners` in `items.ts`, left to right. `image` is 1536×800 and `phone` 1122×1200, drawn on pure white with the street line at the very bottom. `title` is a clock time such as `18:40`. `spots` puts a product on a window: `[product id, x%, y%, phone x%, phone y%]`. An owner without a street drawing can use any wide picture on white, or one banner. |
| Preorder dates, limits, current step | `rounds` of each product in `items.ts`. Write real dates in Korean time, in the order open, close, print, pack, ship: `{ at: ["2027-03-02 10:00", "2027-03-12 23:59", "2027-03-15", "2027-03-22", "2027-03-25"], limit: 2, total: 300 }`. Leave `rounds` out for a product that ships now. |
| The story behind a drawing | `memo` in `items.ts`. Use only what the owner wrote; fix spelling, add nothing. |
| The gallery | `artworks` in `items.ts`: picture (3:4 on white), hour or year, title, one sentence, products made from it |
| Artist name, introduction, channels | `creator` in `items.ts` |
| Delivery and exchange note under the buy button | `delivery` in `src/lib/shop-info.ts`. Keep it equal to the shipping fee below. |
| Shipping fee and free-shipping threshold | `FEES` in `src/lib/sample-shop/visitor.ts` now, the two `SHOP_` settings in step 8 once live |
| Page titles and words such as 상품 | `storefrontText` in `src/lib/ui-text.ts`, bottom tab names in `src/services/app/page/layout/app-tabs.ts` |
| Colors | The project theme `:root` at the top of `src/app/globals.css` (`--paper`, `--pen`, `--black`), `themeColor` in `src/lib/pwa/config.ts`. Keep text contrast at 4.5:1 or more. |
| Photos | `public/sample/`. Use the owner's photos and set the size of any that is not square in `pictureSizes`. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. |
| Favicon and app icon | `pnpm brand:icons <square picture>` |
| Share image | Edit `docs/brand/og.html`, capture it at 1200×630 into `public/og.png` |
| Sitemap, search listing | The `seo-optimize` skill |

Tests and stories read the sample, so they follow these changes. If one fails after the
change, the sample broke a rule (a link to a missing product, a missing photo, a swatch
without its option); fix the sample, not the test.

## If something fails

| Problem | Do |
| --- | --- |
| `seed:catalog` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded photos. |
| Photos point to an old storage | Remove `.agents/state/seed-photos.json` and run it again before any product is registered. |
| The shop is empty after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SHOP_MODE` out, publish, finish step 7, then switch again. |
| The home or a product did not change on a rerun | Intended: saved homes and existing products are never overwritten. Edit them in the admin. |

## Tell the user

- What still uses the sample: photos, texts and details the owner did not give.
- The live shop looks like the one just checked. Give the full admin address and say where things are:
  상품과 SKU → 수정 for 예약 판매 (dates, 지금 단계), photos, options, prices and 상세페이지; 상품과 SKU → 카테고리 관리 for
  category names and photos; 재고 for stock; 연결 설정 for the long drawing and its windows, home sections, 그림 모음 and 작가 소개.
- Whatever is still a sample (prices, facts, stock, business details) must be replaced
  before selling. Each detail page says so at the bottom until the owner clears
  "맨 아래 안내".
- Preorder products need stock before anyone can order: enter how many they will make.
- Requests to be told about the next opening wait in the admin. They go out by text message
  only after SOLAPI is set up and `/cron/send-notifications` is scheduled every 10 minutes
  (README, 예약 판매). Until then the owner copies the numbers from the product.
- Orders open only after payment is set up. Until then checkout says payment is being
  prepared. When asked, continue with "Payment continuation" in `AGENTS.md`.

## Do not

- Do not switch to live before step 7 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Use the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`: stories and tests use them.
