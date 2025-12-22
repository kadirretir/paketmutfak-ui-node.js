import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import handleMainPage from "./routes/main.js";
import { createDispatchBatchTables } from "./model/helpers/createTable.js";

const app = express();
const port = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.json());
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Statik klasör
app.use(express.static(path.join(__dirname, "public")));
app.use("/", handleMainPage);

app.locals.formatTime = function (iso) {
  if (!iso) return "--:--";
  const date = new Date(iso);
  return date.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};
// await createDispatchBatchTables();
app.locals.startTimerSinceDelivery = function (deliveryTime) {
  if (!deliveryTime) return "--:--";

  const start = new Date(deliveryTime).getTime();

  function getElapsed() {
    const now = Date.now();
    let diff = now - start;
    if (diff < 0) diff = 0;

    const totalSeconds = Math.floor(diff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
      2,
      "0"
    )}:${String(seconds).padStart(2, "0")}`;
  }

  return getElapsed();
};

app.listen(port, () => {
  console.log(`Listening on port ${port}, http://localhost:${port}`);
});
