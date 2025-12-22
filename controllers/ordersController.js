import {
  fetchOrdersByStatus,
  fetchBasketsWithOrders,
  fetchAvailableCouriers,
  fetchOrderById,
  assignOrdersToCourier,
  searchOrders,
  moveOrderToShelf,
  toggleOrderInDispatchBatch,
  fetchActiveDispatchBatch,
  completeDelivery,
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

export async function search_orders_get(req, res) {
  const search = req.query.q || ""; // URL'deki ?search= parametresini al
  const query = search.trim();
  try {
    const orders = await searchOrders(query);
    res.render("pages/search-results", { orders, query }); // searchResults.ejs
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

  const activeBatch = await fetchActiveDispatchBatch();

  const hasItems = activeBatch.orders.length > 0;

  res.render("pages/orders/kurye-sefi-ekrani", {
    preparingOrders: preparingOrders,
    onTheShelfOrders: onTheShelfOrders,
    onTheWayOrders: onTheWayOrders,
    basketsWithOrders: basketsWithOrders,
    availableCouriers: availableCouriers,

    batchId: activeBatch.id,
    batchOrders: activeBatch.orders,
    hasItems,
  });
}

export async function about_get(req, res) {
  res.render("pages/about");
}

export async function move_to_shelf_get(req, res) {
  const orderId = req.params.id;
  if (!orderId) {
    return res.status(400).json({ message: "Order id is required" });
  }

  try {
    await moveOrderToShelf(orderId);
    res.status(200).redirect("/kurye-sefi-ekrani");
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to move order to shelf" });
  }
}
export const dispatch_batch_toggle_get = async (req, res) => {
  const orderId = req.params.orderId;

  try {
    await toggleOrderInDispatchBatch(orderId);
    res.status(200).redirect("/kurye-sefi-ekrani");
  } catch (err) {
    console.error(err);
    res.status(500).send("Dispatch batch error");
  }
};

export const send_courier_get = async (req, res) => {
  const courierId = req.query.courierId;

  if (!courierId) {
    return res.status(400).send("Kurye seçilmeden işlem yapılamaz");
  }

  try {
    await assignOrdersToCourier(courierId);
    res.redirect("/kurye-sefi-ekrani");
  } catch (err) {
    console.error(err);
    res.status(500).send(err.message);
  }
};

export const finish_delivery_get = async (req, res) => {
  const { orderId } = req.params;

  try {
    await completeDelivery(orderId);
    res.redirect("/kurye-sefi-ekrani");
  } catch (err) {
    console.error(err);
    res.status(500).send("Sipariş teslim edilirken hata oluştu");
  }
};
