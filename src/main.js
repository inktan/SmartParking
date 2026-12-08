import "./styles.css";
import "./experience.css";
import { boot, fatal } from "./experience.js";

boot();
import("./app.js").catch(fatal);
