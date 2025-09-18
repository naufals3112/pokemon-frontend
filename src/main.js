import { createApp } from "vue";
import App from "./views/App.vue";
import router from "./router";
import { usePokemonStore } from "./store/pokemon.js";
import "./style.css";

const app = createApp(App);
app.provide("pokemonStore", usePokemonStore());
app.use(router);
app.mount("#app");
