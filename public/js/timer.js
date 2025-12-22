// export function formatTime(iso) {
//   if (!iso) return "--:--";
//   const date = new Date(iso);
//   return date.toLocaleTimeString("tr-TR", {
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }
// // Kullanım örneği:
// // const timeSpan = document.getElementById("time-span");
// // timeSpan.textContent = formatTime("2025-10-15T16:25:00.000Z");

// export function startTimerSinceDelivery(deliveryTime) {
//   if (!deliveryTime) return "--:--";

//   const start = new Date(deliveryTime).getTime();

//   function getElapsed() {
//     const now = Date.now();
//     let diff = now - start;
//     if (diff < 0) diff = 0;

//     const totalSeconds = Math.floor(diff / 1000);
//     const hours = Math.floor(totalSeconds / 3600);
//     const minutes = Math.floor((totalSeconds % 3600) / 60);
//     const seconds = totalSeconds % 60;

//     return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
//       2,
//       "0"
//     )}:${String(seconds).padStart(2, "0")}`;
//   }

//   return getElapsed();
// }

// // Kullanım örneği:
// const timerEl = document.getElementById("timer");
// const intervalId = startTimerSinceDelivery("2025-10-15T16:25:00.000Z", timerEl);

// // Intervali durdurmak istersen:
// // clearInterval(intervalId);
