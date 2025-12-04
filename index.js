import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import {
  fetchOrdersByStatus,
  fetchBasketsWithOrders,
  fetchAvailableCouriers,
  searchOrders,
  fetchOrderById,
  assignOrdersToCourier,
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
  const availableCouriers = await fetchAvailableCouriers();

  res.render("index", {
    preparingOrders: preparingOrders,
    onTheShelfOrders: onTheShelfOrders,
    onTheWayOrders: onTheWayOrders,
    basketsWithOrders: basketsWithOrders,
    availableCouriers: availableCouriers,
  });
});
app.get("/search", (req, res) => {
  res.render("search-results", { orders: [] });
});

app.locals.formatTime = function (iso) {
  if (!iso) return "--:--";
  const date = new Date(iso);
  return date.toLocaleTimeString("tr-TR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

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

app.post("/search", async (req, res) => {
  const query = req.body.search?.trim();
  if (!query) return res.redirect("/search");

  try {
    const orders = await searchOrders(query);
    res.render("search-results", { orders }); // searchResults.ejs
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sunucu hatası" });
  }
});

app.get("/order/:id", async (req, res) => {
  const orderId = req.params.id;
  const order = await fetchOrderById(orderId);
  if (!order) {
    return res.status(404).send("Order not found");
  }
  res.render("order-details", { order: order });
});

app.post("/add-to-basket", async (req, res) => {
  const { courierId, orderIds } = req.body;
  const result = await assignOrdersToCourier(orderIds, courierId);
  console.log(result);
  res.status(200).json(result);

  // Burada veritabanı işlemi yaparak siparişlere kuryeyi atayın
  // await assignCourierToOrders(courierId, orderIds);

  // res.redirect("/orders"); // GET /orders çalışır ve sayfa güncel olur
});
app.listen(port, () => {
  console.log(`Listening on port ${port}, http://localhost:${port}`);
});
