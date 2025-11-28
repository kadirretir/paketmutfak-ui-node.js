import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  fetchOrdersByStatus,
  fetchBasketsWithOrders,
  searchOrders,
} from "./model/sql/read.js";
const app = express();
const port = 3000;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.json());
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// Statik klasör
app.use(express.static(path.join(__dirname, "public")));

app.get("/", async (req, res) => {
  const preparingOrders = await fetchOrdersByStatus("PREPARING");
  const onTheShelfOrders = await fetchOrdersByStatus("ON_THE_SHELF");
  const onTheWayOrders = await fetchOrdersByStatus("ON_THE_WAY");
  const basketsWithOrders = await fetchBasketsWithOrders();
  res.render("index", {
    preparingOrders: preparingOrders,
    onTheShelfOrders: onTheShelfOrders,
    onTheWayOrders: onTheWayOrders,
    basketsWithOrders: basketsWithOrders,
  });
});

app.post("/search", async (req, res) => {
  const query = req.body.search?.trim();
  if (!query)
    return res.status(400).json({ error: "Arama sorgusu boş olamaz." });

  try {
    const orders = await searchOrders(query);
    res.json({ orders });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sunucu hatası" });
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}, http://localhost:${port}`);
});
