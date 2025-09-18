import fs from "fs";
import path from "path";
import https from "https";

const assets = {
  "pokemon-logo.png": "https://pokedex-power.vercel.app/assets/pokemon-logo.png",
  "pikachu.png": "https://pokedex-power.vercel.app/assets/pikachu.png",
  "pokecatch.png": "https://pokedex-power.vercel.app/assets/pokecatch.png",
  "pokesmall.png": "https://pokedex-power.vercel.app/assets/pokesmall.png",
  "pokeloading.png": "https://pokedex-power.vercel.app/assets/pokeloading.png",
  "pokeactive.png": "https://pokedex-power.vercel.app/assets/pokeactive.png",
  "poke-shadow.png": "https://pokedex-power.vercel.app/assets/poke-shadow.png",
  "stats/hp.png": "https://pokedex-power.vercel.app/assets/stats/hp.png",
  "stats/attack.png": "https://pokedex-power.vercel.app/assets/stats/attack.png",
  "stats/defense.png": "https://pokedex-power.vercel.app/assets/stats/defense.png",
  "stats/special-attack.png": "https://pokedex-power.vercel.app/assets/stats/special-attack.png",
  "stats/special-defense.png": "https://pokedex-power.vercel.app/assets/stats/special-defense.png",
  "stats/speed.png": "https://pokedex-power.vercel.app/assets/stats/speed.png"
};

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const dir = path.dirname(dest);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      res.pipe(file);
      file.on("finish", () => file.close(resolve));
    }).on("error", (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
}

async function main() {
  for (const [filename, url] of Object.entries(assets)) {
    const dest = path.join("public/assets", filename);
    console.log(`Downloading ${filename}...`);
    await downloadFile(url, dest);
  }
  console.log("✅ Semua asset sudah didownload ke folder public/assets/");
}

main();
