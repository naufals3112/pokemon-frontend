# ⚡ Modern Web Pokédex — Vue 3 + Vite + Tailwind CSS

<p align="center">
  <img src="public/assets/pokemon-logo.png" alt="Pokédex Logo" width="320" />
</p>

<p align="center">
  <strong>A futuristic, ultra-responsive Web Pokédex & Arcade Battle Arena built with Vue 3 (Composition API), Vite, PokéAPI, and Tailwind CSS.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Vue.js-3.5-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/Vite-7.1-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License" />
</p>

---

## ✨ Features

- 🎨 **Modern Glassmorphic Dark UI**: Designed with modern glass panels, glowing borders, custom ambient gradients, and responsive layouts.
- 🔍 **Real-time Explorer & Filtering**: Live search by name or ID (#001 → #151), filter by elemental types (Fire, Water, Grass, Electric, etc.), and sort entries.
- ⚡ **Detailed Pokémon Specs**: High-res official artwork, animated base stats bars, height, weight, base experience, and complete move sets.
- 🎯 **Pokéball Catching System**: Interactive Pokéball throw animation with wobble effects, random escape probability, nickname assignment, and local persistence.
- ⚔️ **Arcade Battle Arena**: Turn-based combat minigame against wild Pokémon featuring type-effectiveness calculation multiplier, floating combat damage, HP gauges, and win-streak tracking.
- 🎒 **Vault & Collection Progress**: Track your Kanto Pokédex completion percentage, filter caught species, rename, or release companions.
- 📜 **Audit History Log**: Activity timeline capturing catching, releasing, and battle outcomes with instant reset options.

---

## 🚀 Tech Stack

- **Framework**: [Vue 3](https://vuejs.org/) (Composition API with `<script setup>`)
- **Build Tool**: [Vite 7](https://vitejs.dev/)
- **Routing**: [Vue Router 4](https://router.vuejs.org/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) + Custom Glassmorphism Utilities
- **HTTP Client**: [Axios](https://axios-http.com/)
- **Data Source**: [PokéAPI](https://pokeapi.co/) & Official High-Res Artworks
- **State Management & Persistence**: Vue Reactive Store + HTML5 LocalStorage

---

## 🛠️ Getting Started

### Prerequisites
Make sure you have Node.js (v18.0.0 or higher) installed on your system.

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/naufals3112/pokemon-frontend.git
   cd pokemon-frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open your browser at `http://localhost:5173`.

4. **Build for production**:
   ```bash
   npm run build
   ```

---

## 📁 Project Structure

```
web-pokedexx/
├── public/
│   └── assets/              # Logos, Pokeballs, and UI sprites
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Navbar.vue       # Floating glassmorphic navigation bar
│   │   └── ModalCatch.vue   # Pokéball catch animation modal
│   ├── services/            # PokéAPI client endpoints
│   ├── store/               # Centralized reactive state & LocalStorage logic
│   ├── views/               # Application pages
│   │   ├── Home.vue         # Pokédex Explorer with filters & search
│   │   ├── Detail.vue       # Pokémon Specs & Stat Progress Bars
│   │   ├── Battle.vue       # Arcade Battle Arena
│   │   ├── Keep.vue         # My Collection Vault & Progress
│   │   └── History.vue      # Activity Timeline Log
│   ├── App.vue
│   ├── main.js
│   └── style.css            # Base design system & glass utilities
├── tailwind.config.js       # Custom design tokens & type color definitions
├── vite.config.js
└── package.json
```

---

## 📜 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<p align="center">Crafted with ❤️ for Pokémon fans & developers.</p>
