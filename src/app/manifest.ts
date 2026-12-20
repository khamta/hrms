import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ລະບົບຄຸ້ມຄອງພະນັກງານ HRMS",
    short_name: "HRMS",
    description:
      "ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ ພ້ອມສະແກນເຂົ້າ-ອອກວຽກ ຮອງຮັບມືຖື ແລະ ຫຼາຍອົງກອນ",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#172554",
    theme_color: "#172554",
    lang: "lo",
    categories: ["business", "productivity"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "ສະແກນເຂົ້າ-ອອກວຽກ",
        short_name: "ສະແກນເຂົ້າ-ອອກ",
        description: "ບັນທຶກເວລາເຂົ້າ-ອອກວຽກດ້ວຍ GPS, QR ຫຼື PIN",
        url: "/attendance-scan",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "ຂໍລາພັກ",
        short_name: "ລາພັກ",
        description: "ຍື່ນຄຳຂໍລາພັກ ແລະ ກວດໂຄຕ້າວັນພັກ",
        url: "/leave-requests",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "ເງິນເດືອນ (Payroll)",
        short_name: "ເງິນເດືອນ",
        description: "ເບິ່ງສະລິບເງິນເດືອນ ແລະ ປະຫວັດການຈ່າຍ",
        url: "/payroll",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
