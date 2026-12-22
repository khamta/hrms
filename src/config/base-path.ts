/**
 * Path ເລີ່ມຕົ້ນຂອງແອັບ (basePath ໃນ next.config.ts) — ເຂົ້າຜ່ານ https://task-report.sdplao.com/hrms/
 *
 * Next.js ເຕີມ basePath ໃຫ້ອັດຕະໂນມັດສະເພາະ <Link>, router.*, redirect()
 * ແຕ່ບໍ່ເຕີມໃຫ້ <Image>, <img>, <a href>, fetch(), window.location, manifest, service worker, Auth.js
 * — ທຸກຈຸດເຫຼົ່ານັ້ນເອີ້ນ withBasePath("/...") ເພື່ອບໍ່ໃຫ້ຫຼຸດໄປຮາກໂດເມນ
 */
export const BASE_PATH = "/hrms";

/**
 * ເຕີມ BASE_PATH ໜ້າ path ພາຍໃນທີ່ຂຶ້ນຕົ້ນດ້ວຍ "/"
 * ຄືນຄ່າເດີມຖ້າເປັນ URL ພາຍນອກ (http/https/data/blob) ຫຼືມີ BASE_PATH ນຳໜ້າຢູ່ແລ້ວ
 */
export function withBasePath(path: string): string {
  if (!BASE_PATH || !path.startsWith("/")) return path;
  if (path === BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}
