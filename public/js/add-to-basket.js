// const basket = new Proxy([], {
//   set(target, property, value) {
//     // Diziyi güncelle
//     target[property] = value;
//     // Dizide bir değişiklik olduğunda çalışacak fonksiyon
//     console.log("Basket güncellendi");
//     handleBasketChange();

//     return true; // set işleminin başarılı olduğunu belirt
//   },
// });

// document.addEventListener("DOMContentLoaded", () => {
//   const courierSelect = document.getElementById("courierSelect");
//   // Sadece RAFTA olan order-card'lar
//   const shelfCards = document.querySelectorAll(".shelf-orders .order-card");
//   shelfCards.forEach((card) => {
//     const addBtn = card.querySelector(".add-to-basket");
//     // Sepete ekleme
//     addBtn.addEventListener("click", (e) => {
//       e.stopPropagation(); // a elementine tıklamayı engelle
//       e.preventDefault(); // linke gitmeyi engelle

//       const orderId = addBtn.dataset.id;
//       addToBasket(orderId); // Basket'e ekle
//       updateBasketCount();
//     });
//   });

//   courierSelect.addEventListener("change", async (e) => {
//     const selectedCourierName = e.target.value;
//     if (!selectedCourierName) return;

//     try {
//       console.log("change, try içi çalıştı, ORDER IDS:", basket);
//       const response = await fetch("/add-to-basket", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           orderIds: Array.from(basket),
//           courierId: selectedCourierName,
//         }),
//       });

//       if (!response.ok) throw new Error("Post isteği başarısız oldu");

//       await response.json();
//       console.log("Kurye başarıyla gönderildi");

//       // Sepeti temizle, Proxy tetiklenecek, UI otomatik güncellenecek
//       basket.length = 0;
//     } catch (error) {
//       console.error("Kurye gönderme hatası:", error);
//     }
//   });
// });

// function handleBasketChange() {
//   // Sepet sayısını güncelle
//   updateBasketCount();
//   console.log("handleBasketChange çalıştı");
//   // Dropdown kontrolü
//   const dropdown = document.getElementById("courier-dropdown");

//   if (basket.length === 0) {
//     dropdown.classList.add("hidden"); // Sepet boş → gizle
//   } else {
//     dropdown.classList.remove("hidden"); // Sepette ürün var → göster
//   }

//   // Sepet içindeki her order-card için border toggle mantığı
//   document.querySelectorAll(".shelf-orders .order-card").forEach((card) => {
//     const orderId = card.querySelector(".add-to-basket").dataset.id;
//     if (basket.includes(orderId)) {
//       card.classList.add("border-3", "border-green-500");
//     } else {
//       card.classList.remove("border-3", "border-green-500");
//     }
//   });
// }

// function addToBasket(orderId) {
//   const index = basket.indexOf(orderId);
//   if (index > -1) {
//     basket.splice(index, 1); // Proxy tetiklenecek
//   } else {
//     basket.push(orderId); // Proxy tetiklenecek
//   }
// }

// function updateBasketCount() {
//   const count = basket.length;
//   document.getElementById("basket-count").innerText = count;
// }
