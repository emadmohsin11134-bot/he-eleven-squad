# The Eleven Squad - Project Structure Guide
For beginners to understand the Next.js project!

---

## Key Files & Folders Explained

### `src/app/`
This is where all your pages and routes live! Next.js uses the **App Router** here.

- **`page.tsx`**: The Homepage! This is equivalent to `index.html` in traditional websites. When someone visits your domain, this is what they see first!
- **`layout.tsx`**: The Root HTML Layout! This wraps every single page in your application - like the base `<html>` and `<body>` tags!
- **`globals.css`**: Global Styles! All your app-wide CSS goes here!
- **`(auth)/`**, **`dashboard/`**, etc.: Folders in `app/` become **URL routes**! For example:
  - `app/login/page.tsx` → `http://localhost:3000/login`
  - `app/dashboard/page.tsx` → `http://localhost:3000/dashboard`

### `src/components/`
Reusable UI components! These are like building blocks you can use on multiple pages! For example:
- `Navbar.tsx` - Header navigation bar
- `ui/` folder - Small UI elements like buttons, inputs, cards, etc.
- `Hero.tsx`, `Features.tsx`, etc. - Sections for the homepage

### `public/`
Static assets! Images, fonts, icons, etc. - anything you want accessible via a direct URL!
- Example: `public/logo.png` → `http://localhost:3000/logo.png`

### `src/lib/`
Utility functions and library configurations! For example:
- `supabase/` - Database client setup
- `utils.ts` - Helper functions

### `src/hooks/`
Custom React hooks! Reusable logic for your components!
- `use-auth.tsx` - Handles user authentication state
- `use-toast.ts` - For showing notifications

### `src/types/`
TypeScript type definitions! Makes your code more reliable!

### `supabase/`
Supabase database schemas and config!

### Other Important Files
- `package.json` - Lists project dependencies and scripts!
- `next.config.js` - Next.js configuration!
- `tailwind.config.ts` - Tailwind CSS configuration!
- `tsconfig.json` - TypeScript configuration!
- `.env.local` - Environment variables (secret keys, API URLs, etc.) - **DO NOT commit this file to Git!**

---

## How to Run the Project
1. Install Node.js from https://nodejs.org
2. Open your terminal in this folder
3. Run `npm install` to install dependencies
4. Run `npm run dev` to start the development server!
5. Visit http://localhost:3000 in your browser!
