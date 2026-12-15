# SuroyX — User Manual

## 1. Overview
SuroyX is a Cebu tourist guide web application ("Laag Cebu with SuroyX"). Users can explore tourist spots across Cebu, view them on an interactive map dashboard, read and write reviews, react with hearts, save favorite places, and manage their profile.

## 2. Getting Started

### 2.1 Creating an Account
1. Open the app URL (e.g. `https://suroy-x.vercel.app`).
2. You will be redirected to the **Login** page (`/login`).
3. Click **"Register here"**.
4. Fill in:
   - **Full Name**
   - **Email Address**
   - **Password** (minimum 8 characters)
   - **Confirm Password**
5. Click **Create Account**.
6. Wait for the **"Account created successfully!"** confirmation modal.
7. You will be redirected to the Dashboard.

### 2.2 Logging In
1. Go to `/login`.
2. Enter your registered **Email Address** and **Password** (use the 👁️ icon to show/hide password).
3. Click **🚀 Log In**.
4. Wait for the **"Successfully logged in!"** confirmation with chime/vibration feedback.
5. You will be redirected to your **Dashboard**.

### 2.3 Logging Out
1. Click **Sign out** in the top navigation bar.
2. A confirmation prompt appears: **"Are you sure you want to sign out?"**
3. Click **Yes, sign out** to confirm, or **Cancel** to stay logged in.

## 3. Navigating the App

| Navigation Link | Route | Description |
|---|---|---|
| **Laag** | `/explore` | Browse, search, filter, and sort all Cebu tourist spots |
| **Map** | `/dashboard` | Interactive Cebu map with clickable city/municipality pins and map guides |
| **Saved** | `/saved` | Your personal list of bookmarked places |
| **Profile** | `/profile` | Manage display name, profile picture, and password |

## 4. Exploring Places (Laag / `/explore`)
- **Search bar:** Type a place name, city, or municipality to filter instantly.
- **Sort dropdown:** Sort by *Top rated*, *Most reviewed*, or *A → Z*.
- **Category chips:** Filter by Nature, City, Food, History, or Beach.
- **Region chips:** Filter by North, Central, South, or Southwest Cebu.
- Click any card to open the **Place Detail** page.

## 5. Viewing a Place (`/place/:id`)
- View the hero photo, location, region, category, average star rating, and description.
- Click **♡ Save place** / **♥ Saved** to add/remove the spot from your Saved list.
- Scroll down to read existing reviews with hearts and dates.

## 6. Writing a Review
1. In the **Write a review** panel, click the stars (1–5) to set your rating.
2. Type your review in the text box.
3. Click **Post review**.
4. A **"Review posted ✓"** toast confirms your review.
5. Your review appears at the top of the Reviews list with your current avatar and display name.

## 7. Hearting Reviews
- Click the **♡** button on any review to heart it (toggles **♥**).
- Your heart increments the count next to the button.

## 8. Map Dashboard (`/dashboard`)
- Click a pin (e.g. *📌 Danao City (North)*, *📌 Cebu City (Central)*) to switch cities.
- The right panel shows that city's tagline and tourist spots.
- Click **🧭 Open Map Guide** on any spot to open Google Maps in a new tab.

## 9. Saving Places (`/saved`)
- All places you hearted with **Save place** appear here.
- The **Saved** navbar badge shows your count.
- If empty, you'll see **"Nothing saved yet"** with a link back to Laag.

## 10. Profile (`/profile`)
- **Avatar:** Click your profile photo to upload a new picture (max 1MB). Your new avatar updates across your reviews automatically.
- **Display Name:** Edit and click **Save Profile**.
- **Change Password:** Enter a new password (min 8 chars), confirm it, and click **Change Password**.
- All changes show a confirmation toast and persist in Supabase.

## 11. Session & Access
- Public visitors are redirected to `/login` if they try to access protected pages.
- Logged-out users cannot save places, post reviews, or heart reviews.
- The admin panel (`/admin`) is restricted to authorized admin accounts only.
