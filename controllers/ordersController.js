import {
  fetchOrdersByStatus,
  fetchBasketsWithOrders,
  fetchAvailableCouriers,
  fetchOrderById,
  assignOrdersToCourier,
  searchOrders,
} from "../model/sql/read.js";

export async function home_get(req, res) {
  const preparingOrders = await fetchOrdersByStatus("PREPARING");
  const onTheShelfOrders = await fetchOrdersByStatus("ON_THE_SHELF");
  const onTheWayOrders = await fetchOrdersByStatus("ON_THE_WAY");
  const completedOrders = await fetchOrdersByStatus("COMPLETED");

  const availableCouriers = await fetchAvailableCouriers();

  res.render("pages/home/home", {
    preparingOrders: preparingOrders,
    onTheShelfOrders: onTheShelfOrders,
    onTheWayOrders: onTheWayOrders,
    availableCouriers: availableCouriers,
    completedOrders: completedOrders,
  });
}

export async function order_details_get(req, res) {
  const orderId = req.params.id;
  const order = await fetchOrderById(orderId);
  if (!order) {
    return res.status(404).send("Order not found");
  }
  res.render("pages/order-details", { order: order });
}

export async function add_to_basket_post(req, res) {
  const { courierId, orderIds } = req.body;
  const result = await assignOrdersToCourier(orderIds, courierId);
  console.log(result);
  res.status(200).json(result);

  // Burada veritabanı işlemi yaparak siparişlere kuryeyi atayın
  // await assignCourierToOrders(courierId, orderIds);

  // res.redirect("/orders"); // GET /orders çalışır ve sayfa güncel olur
}

export async function search_orders_get(req, res) {
  const search = req.query.q || ""; // URL'deki ?search= parametresini al
  const query = search.trim();
  try {
    const orders = await searchOrders(query);
    res.render("pages/search-results", { orders }); // searchResults.ejs
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Sunucu hatası" });
  }
}

export async function kurye_sefi_ekrani_get(req, res) {
  const preparingOrders = await fetchOrdersByStatus("PREPARING");
  const onTheShelfOrders = await fetchOrdersByStatus("ON_THE_SHELF");
  const onTheWayOrders = await fetchOrdersByStatus("ON_THE_WAY");
  const basketsWithOrders = await fetchBasketsWithOrders();
  const availableCouriers = await fetchAvailableCouriers();

  res.render("pages/orders/kurye-sefi-ekrani", {
    preparingOrders: preparingOrders,
    onTheShelfOrders: onTheShelfOrders,
    onTheWayOrders: onTheWayOrders,
    basketsWithOrders: basketsWithOrders,
    availableCouriers: availableCouriers,
  });
}

export async function about_get(req, res) {
  res.render("pages/about");
}
