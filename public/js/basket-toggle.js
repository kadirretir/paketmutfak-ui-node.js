// document.addEventListener("DOMContentLoaded", () => {
//   const basketHeaders = document.querySelectorAll(
//     ".w-full.cursor-pointer.rounded-t-2xl"
//   );

//   basketHeaders.forEach((header) => {
//     header.addEventListener("click", () => {
//       const content = header.nextElementSibling;
//       if (!content) return;

//       // content'in mevcut render yüksekliğini al
//       const currentHeight = content.offsetHeight;
//       if (currentHeight > 100) {
//         // Kapat
//         content.style.maxHeight = "0px";
//         content.style.opacity = "0";
//         header.classList.remove("bg-cyan-300");
//       } else {
//         // Aç
//         content.style.maxHeight = content.scrollHeight + "px";
//         content.style.opacity = "1";
//         header.classList.add("bg-cyan-300");
//       }
//     });
//   });
// });
