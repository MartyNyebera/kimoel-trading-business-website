# Supabase setup — Product database & admin login

The product admin panel (`/admin`) stores products in **Supabase**. Do this one-time
setup, then everything works. ~15 minutes.

## 1. Create the project
1. Go to https://supabase.com → sign in → **New project**.
2. Name it (e.g. `kimoel-trading`), set a database password, pick a region, create.
3. Wait for it to finish provisioning.

## 2. Get your API keys
1. Project → **Settings** (gear) → **API**.
2. Copy the **Project URL** (e.g. `https://abcd1234.supabase.co`) and the **anon public** key.
3. In the app's `.env` file, set:
   ```
   VITE_SUPABASE_URL=https://abcd1234.supabase.co
   VITE_SUPABASE_ANON_KEY=<the anon public key>
   ```
   > The anon key is meant to be public — the database's security rules (RLS) are what
   > actually protect your data. **Never** put the `service_role` key in `.env`.

## 3. Create the image bucket
1. Project → **Storage** → **New bucket**.
2. Name it exactly `product-images`, toggle **Public bucket** ON, create.

## 4. Run the database setup
1. Project → **SQL Editor** → **New query**.
2. Paste the entire contents of [`setup.sql`](./setup.sql) → **Run**.
   (Creates the `products` table, security rules, and storage rules.)

## 5. Upload the starter images
The 8 existing product images are in `src/assets/`. Upload them into the
`product-images` bucket, **renamed** to these exact names:

| Upload this file from `src/assets/` | Rename it to |
| --- | --- |
| `Electrical Supplies.jpg` | `electrical-supply.jpg` |
| `Electrical Panel.png` | `electrical-panel.png` |
| `Cable Tray.jpg` | `cable-tray.jpg` |
| `AC Motors and Gear Motors.png` | `ac-motors.png` |
| `Bearing and Seal.jpg` | `bearings-seals.jpg` |
| `Pneumatic Cylinder Accessories.jpg` | `pneumatic-accessories.jpg` |
| `Conveyor System.png` | `conveyor-system.png` |
| `Jigs and Fixtures.png` | `jigs-fixtures.png` |

## 6. Seed the 8 products
1. Open [`seed.sql`](./seed.sql).
2. Find & replace every `YOUR_PROJECT_REF` with your project ref (the subdomain from
   your Project URL — for `https://abcd1234.supabase.co` it's `abcd1234`).
3. Paste into **SQL Editor** → **Run**.

## 7. Create your admin login
1. Project → **Authentication** → **Users** → **Add user** → **Create new user**.
2. Enter your email + a strong password. Turn OFF "Auto-confirm" only if you want an
   email flow; for a single admin, leave it confirmed so you can log in immediately.
3. Project → **Authentication** → **Sign In / Providers** (or **Settings**) →
   turn **OFF** "Allow new users to sign up". This ensures only your account exists.

## 8. Done — try it
- `npm run dev`, then open `http://localhost:8080/admin` → log in with the account
  from step 7 → add / edit / delete products.
- The homepage **Our Products** section and `/products` now read live from Supabase.

---

### If products don't appear
- Check the browser console for a Supabase warning about missing env vars (step 2).
- Confirm `setup.sql` ran without errors and the bucket is named exactly `product-images`.
- Confirm you replaced `YOUR_PROJECT_REF` in `seed.sql` before running it.
