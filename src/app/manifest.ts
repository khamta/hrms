import type { MetadataRoute } from "next";
import { BASE_PATH, withBasePath } from "@/config/base-path";

export default function manifest(): MetadataRoute.Manifest {
  const scope = `${BASE_PATH}/`;
  return {
    id: scope,
    name: "ລະບົບຄຸ້ມຄອງພະນັກງານ HRMS",
    short_name: "HRMS",
    description:
      "ລະບົບຈັດການ ແລະ ຄຸ້ມຄອງພະນັກງານ ພ້ອມສະແກນເຂົ້າ-ອອກວຽກ ຮອງຮັບມືຖື ແລະ ຫຼາຍອົງກອນ",
    start_url: withBasePath("/"),
    scope,
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#172554",
    theme_color: "#172554",
    lang: "lo",
    categories: ["business", "productivity"],
    icons: [
      {
        src: withBasePath("/icons/icon-192x192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: withBasePath("/icons/icon-512x512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: withBasePath("/icons/icon-maskable-512x512.png"),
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
        url: withBasePath("/attendance-scan"),
        icons: [{ src: withBasePath("/icons/icon-192x192.png"), sizes: "192x192" }],
      },
      {
        name: "ຂໍລາພັກ",
        short_name: "ລາພັກ",
        description: "ຍື່ນຄຳຂໍລາພັກ ແລະ ກວດໂຄຕ້າວັນພັກ",
        url: withBasePath("/leave-requests"),
        icons: [{ src: withBasePath("/icons/icon-192x192.png"), sizes: "192x192" }],
      },
      {
        name: "ເງິນເດືອນ (Payroll)",
        short_name: "ເງິນເດືອນ",
        description: "ເບິ່ງສະລິບເງິນເດືອນ ແລະ ປະຫວັດການຈ່າຍ",
        url: withBasePath("/payroll"),
        icons: [{ src: withBasePath("/icons/icon-192x192.png"), sizes: "192x192" }],
      },
    ],
  };
}
