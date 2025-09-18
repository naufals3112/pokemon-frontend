import { createRouter, createWebHistory } from "vue-router";
import Home from "../views/Home.vue";
import Detail from "../views/Detail.vue";
import Battle from "../views/Battle.vue";
import Keep from "../views/Keep.vue";
import History from "../views/History.vue";

const routes = [
  { path: "/", name: "Home", component: Home },
  { path: "/pokemon/:id", name: "Detail", component: Detail, props: true },
  { path: "/battle/:id?", name: "Battle", component: Battle, props: true }, // ⬅ id opsional
  { path: "/pokedex", name: "Keep", component: Keep },
  { path: "/history", name: "History", component: History },
];

export default createRouter({ history: createWebHistory(), routes });
