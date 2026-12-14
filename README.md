# ✨ Sriya's World — Pastel Pixel-Art Life Simulation ♡

[![Live Demo](https://img.shields.io/badge/Live%20Demo-sriyas--world.vercel.app-ff85b8?style=for-the-badge&logo=vercel&logoColor=white)](https://sriyas-world.vercel.app)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react&logoColor=14161d)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-6-8f70db?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev)

An interactive **pastel pixel-art life simulation** built with React, TypeScript, Vite, and Tailwind CSS. Walk through **Sriya's Dream Apartment (`APT #15 ♡`)**, explore **Blossom City**, shop across **12 luxury flagship boutiques**, train with **Khalid at Camel Crew Gym**, watch real embedded **YouTube videos** on the Living Room Smart TV and Cinema Screen, cook meals, customize outfits & beauty looks, and enjoy everyday adventures—all with intuitive click/tap controls and saved progress.

🌐 **Play Live:** [https://sriyas-world.vercel.app](https://sriyas-world.vercel.app)

---

## 🏡 Explore Sriya's Dream Apartment (`APT #15 ♡`)

Walk smoothly from the apartment entrance through clearly labelled, animated doors into every room:

- **Living Room & Smart TV:** Official YouTube IFrame Player API embedded right inside the living room TV, functional remote controls, sofa seating, ambient lighting, and movie-night mode.
- **Bedroom & Guest Bedroom:** Rest, customize aesthetics, and interact with room furniture.
- **Interactive Kitchen & Dining Room:** Step-by-step cooking workflow (wash, chop, mix, cook, plate & serve), working fridge/pantry inventory, step-stool upper cupboards, and dining table meals.
- **Creative Study Room & CSE Library:** Computer Science & Software Engineering bookshelf (Programming, DSA, DBMS, AI/ML, Web & Software Engineering), art/journaling studio, and creative desk.
- **Developer Studio & Virtual OS:** Interactive desktop computer featuring Code Editor + Live Preview, Notes, Calendar, Todo, Calculator, File Explorer, Virtual Terminal, Browser, and Settings.
- **Beauty Studio & Walk-In Wardrobe:** Live character makeup, skincare, perfume spritzing, Dyson hair styling, nails, and layered outfits/footwear customization.
- **Home Theatre & Clean Arcade:** Playable arcade cabinet games with genuine gameplay-earned scores and zero preloaded demo data.
- **Wellness & Leisure Rooms:** Luxury Bathroom, Home Gym, Laundry Room, Indoor Botanical Garden, Balcony, Swimming Pool, and Rooftop Garden Resort.
- **Blue iPhone 15 Companion:** Access your photo gallery, notes, reminders, calendar, calculator, and settings whenever you open the phone from the navigation bar.

---

## 🌆 Blossom City Destinations

Step outside `APT #15` to explore a full-screen interactive city with walking, bicycle, and scooter travel:

### 🏛️ Dreamlight Luxury Mall (3 Floors · 12 Flagship Stores · 230+ Unique Products)
Every storefront opens into its own dedicated full-screen luxury interior with category filters, search, live character try-on, shopping bag, receipts, and real syncing into Sriya's Wardrobe, Footwear, Beauty Room, Kitchen Pantry, and Apartment Editor:

| Floor | Flagship Stores |
| :--- | :--- |
| **Floor 1** | **SRIYA BOUTIQUE ♡** · **NIKE ♡ — JUST DO IT** · **Luxury Handbags Boutique** · **Lumière Fine Jewellery** |
| **Floor 2** | **SEPHORA** · **Jardin de Parfum** · **ROLEX — Luxury Watch Boutique** · **Lumina Tech Studio** |
| **Floor 3** | **Maison Luxury Home** · **Cloud Plush & Toys** · **Étoile Five-Star Dining** *(live chef counter & table service)* · **Gelato Cloud Parlour** *(18 artisan flavours + sundaes & waffles)* |

### 💪 Camel Crew Gym (Owner & Head Trainer: Khalid)
- Symmetrical luxury fitness club with Cardio Zone, Strength Zone, Functional Zone, Reception, Locker Room, and interactive **Khalid** personal trainer NPC.
- **115 exercises across 12 categories** (Chest, Back, Shoulders, Biceps, Triceps, Legs, Glutes, Abs & Core, Cardio, Functional, Mobility, Yoga & Recovery) + **19 structured training programs** + live physical character exercise animations and workout tracker.

### 🌸 More City Venues
- **SRIYA PARK ♡:** 8 themed zones (Swimming Pool, Playground, Flower Garden, Picnic Area, Mini Carnival, Pet Playground, Outdoor Fitness, Romantic Garden) and 10 playable mini-games & rides.
- **☁️ SRIYA CLOUD CAFE ♡:** Dreamy pastel cloud café (*"A little cloud of happiness in every cup"*).
- **Blossom Food Street:** 8 interactive night-market food stalls with live cooking animations and lantern-lit seating.
- **Petal & Bloom Flower Boutique:** Interactive custom bouquet crafting and floral shop.
- **Pastel Cinema & Arcade:** Official embedded YouTube cinema screen, reclining seating, and 4 playable arcade machines.
- **Velvet Pastel Beauty Salon:** Hair styling, makeup customization, skincare spa, and manicure services.
- **Blossom Fresh Organic Supermarket** & **Pastel Palette Art & Stationery Boutique.**

---

## 🛠️ Tech Stack

- **Frontend:** React 19, TypeScript 5.7, Vite 6
- **Styling & Animation:** Tailwind CSS 3, Framer Motion, custom pixel-crisp SVG artwork & sprite animation controller
- **Icons:** Lucide React
- **Hosting & Serverless API:** Vercel (`vercel.json` + `/api/youtube/search` serverless proxy)
- **Persistence:** Client-side `localStorage` state saving across apartment rooms, inventories, wardrobe, mall collections, and gym workouts

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js 18+ and npm

### Installation & Run
```bash
git clone https://github.com/Sriya1505/SRIYA-S-APARTMENT.git
cd SRIYA-S-APARTMENT
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Build for Production
```bash
npm run build
npm run preview
```

### Optional: YouTube Keyword Search Configuration
Direct YouTube URL playback inside the Living Room Smart TV and Cinema Screen works out of the box with **no API key**.

To also enable keyword search via `/api/youtube/search`, add a server-side environment variable (never exposed to the client bundle):
```env
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
```

---

## 📁 Project Structure

```text
├── api/
│   └── youtube/search.ts      # Vercel serverless YouTube Data API v3 proxy
├── public/                    # PWA manifest, service worker & icons
├── src/
│   ├── arcade/                # Clean playable arcade hub & engines
│   ├── bathroom/              # Luxury bathroom & bubble bath system
│   ├── beauty/                # Beauty studio, makeup, skincare & Dyson hair styling
│   ├── character/             # Character sprites, animations, movement & collision
│   ├── city/                  # Blossom City, Dreamlight Mall, Camel Crew Gym, Sriya Park & venues
│   ├── components/            # Apartment shell, rooms, doors & navigation
│   ├── context/               # Core apartment state & toasts
│   ├── editor/                # Apartment furniture customization & placement
│   ├── engine/                # Click-to-interact pathfinding & collision engine
│   ├── kitchen/               # Cooking workflow, fridge/pantry & recipes
│   ├── livingroom/            # Smart TV, YouTube IFrame player, sofa & lighting
│   ├── os/                    # Interactive virtual desktop OS & apps
│   ├── personal/              # Entrance intro, Blue iPhone 15 & photo gallery
│   ├── studio/                # Creative study room & CSE textbook library
│   ├── theatre/               # Home theatre & movie night controls
│   └── wardrobe/              # Layered outfits, shoes & accessories
├── vercel.json                # Vercel Vite build & SPA rewrites
└── vite.config.ts             # Vite config + local YouTube search dev proxy
```

---

Made with ♡ for **Sriya's World**.
