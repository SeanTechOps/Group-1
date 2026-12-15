# SuroyX — Admin Manual

## 1. Overview
The SuroyX Admin Dashboard (`/admin`) allows administrators to monitor platform statistics, manage tourist places (Add/Edit/Delete with image uploads), moderate/delete reviews, and view registered users.

## 2. Accessing the Admin Panel

### 2.1 Admin Login
1. Go directly to: `https://suroy-x.vercel.app/admin/login`
2. Enter the authorized administrator email and password.
3. Click **🛡️ Admin Log In**.
4. If the account is not in the admin allowlist, you will see:
   - *"This account does not have admin access."* (and the session is signed out).
5. On success, you'll see the **"Successfully logged in!"** modal and are redirected to `/admin`.

### 2.2 Authorized Admin Accounts
- `suroyxadmin@gmail.com`

### 2.3 Signing Out
1. Click **Sign out** in the dark admin navbar.
2. Confirm **"Are you sure you want to sign out?"** → **Yes, sign out**.
3. You are returned to `/admin/login`.

## 3. Admin Dashboard Tabs

| Tab | What you can do |
|---|---|
| **Overview** | See platform stats (Total Places, Total Reviews, Total Hearts, Registered Users) + Places Overview table |
| **Places** | Add new places, Edit existing places, Delete places, upload place photos |
| **Reviews** | View all reviews across all places, Delete inappropriate/spam reviews |
| **Users** | View all registered users with their name, email, role, and join date |

## 4. Managing Places

### 4.1 Adding a New Place
1. Click the **Places** tab.
2. Click **+ Add New Place**.
3. Fill in the form:
   - **Place Name** (e.g. Kawasan Falls)
   - **Location / City** (e.g. Badian)
   - **Emoji** (e.g. 💦)
   - **Category** (Nature / City / Food / History / Beach)
   - **Region** (North / Central / South / Southwest)
   - **Place Photo** — click the camera dropzone or drag-and-drop an image file (JPG/PNG/WebP, max 8MB). The image is automatically resized (max 800px wide, JPEG quality 0.78) and stored directly in the database.
   - **Description**
4. Click **Add Place**.
5. Toast confirms: **"Added [Place Name] ✓"**.
6. The place immediately appears in `/explore` and in the Overview table.

### 4.2 Editing a Place
1. In the **Places** tab, click **Edit** on any row.
2. The modal pre-fills with existing values.
3. Change any field or drop a new photo.
4. Click **Save Changes**.
5. Toast confirms: **"Updated [Place Name] ✓"**.

### 4.3 Deleting a Place
1. Click **Delete** on a place row.
2. Confirm in the custom modal: **Delete this place?** → **Yes, delete**.
3. Toast confirms: **"Removed [Place Name] ✓"**.
   - Note: reviews tied to that place remain in the database but won't display since the place no longer exists.

## 5. Moderating Reviews
1. Click the **Reviews** tab.
2. Each card shows the reviewer's name, which place it was on, and the review text.
3. Click **Delete** on a review.
4. Confirm in the modal: **Delete this review?** → **Yes, delete**.
5. Toast confirms: **"Review deleted ✓"**.

## 6. Viewing Users
- The **Users** tab lists all registered profiles with:
  - Display Name
  - Email
  - Role (`Admin` or `User`)
  - Joined Date

## 7. Refreshing Data
- Click **↻ Refresh** in the admin navbar to reload saved counts, users, and stats without leaving the page.

## 8. Technical Notes & Permissions
- Admin access is enforced in two places:
  1. **Frontend:** `isAdminUser()` checks the session email against `ADMIN_EMAILS` and `user_metadata.is_admin`.
  2. **Backend (Supabase RLS):** Row-Level Security policies restrict `INSERT / UPDATE / DELETE` on `places`, `reviews`, and `profiles` to `auth.jwt() ->> 'email' = 'suroyxadmin@gmail.com'`.
- Table-level `GRANT`s are required for `authenticated` role (`SELECT, INSERT, UPDATE, DELETE` on `places`, `reviews`, `profiles`, `saved_places`, `review_hearts`).
- All modals (Delete Review, Delete Place, Add/Edit Place, Sign Out) use custom React overlays — no native `window.confirm()` / `alert()`.
- There is no hardcoded image URL input — images are uploaded via drag-and-drop/camera picker and compressed to Base64 via `fileToCompressedDataUrl()`.
