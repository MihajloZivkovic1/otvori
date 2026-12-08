import { fileURLToPath } from 'node:url';

/** `apps/api/assets/living-room-21/photos/` — the same relative path from `src/scripts` (tsx) and `dist/scripts` (production image). */
export const LIVING_ROOM_PHOTOS_DIR = fileURLToPath(new URL('../../assets/living-room-21/photos/', import.meta.url));

/**
 * The venue's own photos (the December 2026 shoot, originals `MDK_*.jpeg` at 3335×5000, ~19 MB each), squared to
 * 800×800 JPEGs so the item pipeline's centre crop keeps the whole plate and the upload stays far under the 8 MB limit.
 * Keyed by the item's Serbian name in `living-room-menu.ts`; a name that appears in two categories (the mortadella
 * phyllo is both a breakfast and a starter) gets the photo on both items. Items not listed here have no photo yet.
 * Used by `seed-living-room.ts` (full seed and `--photos-only`).
 *
 * Unused: MDK_8848 (a second angle of the prosciutto bowl). The plain "Karpaćo" has no photo: MDK_8811 shows the burrata
 * version.
 */
export const LIVING_ROOM_PHOTOS: Record<string, string> = {
  Cappuccino: 'cappuccino.jpg',
  'Matcha latte': 'matcha-latte.jpg',
  'Chai latte': 'chai-latte.jpg',
  'Pink chai latte': 'pink-chai-latte.jpg',
  'Ube blend': 'ube-blend.jpg',

  'Francuski kroasan sa puterom': 'kroasan.jpg',
  'Domaća granola': 'granola.jpg',
  'Karpaćo doručak': 'karpaco-dorucak.jpg',
  'Francuska kajgana': 'francuska-kajgana.jpg',
  'Burek testo sa mortadelom i pistaćima': 'burek-testo-sa-mortadelom.jpg',
  'Bowl sa mortadelom': 'bowl-sa-mortadelom.jpg',
  'Bowl sa pršutom': 'bowl-sa-prsutom.jpg',

  'Burata sa čeri paradajzom': 'burata-sa-ceri-paradajzom.jpg',
  'Karpaćo sa buratom': 'karpaco-sa-buratom.jpg',
  'Naše mazalice sa domaćim pita bread-om': 'mazalice.jpg',
  'Daska pršuta i sireva': 'daska-prsuta-i-sireva.jpg',
  'Daska sireva': 'daska-sireva.jpg',

  'Living Room ćevapi': 'living-room-cevapi.jpg',
  'Beogradska pljeska': 'beogradska-pljeska.jpg',
  'Alpska piletina sa njokama': 'alpska-piletina.jpg',
  'Biftek taljata': 'biftek-taljata.jpg',
  'Teriyaki losos': 'teriyaki-losos.jpg',
  'Panko piletina bowl': 'panko-piletina-bowl.jpg',
  'Pohovani pileći štapići': 'pohovani-pileci-stapici.jpg',

  'Američke palačinke': 'americke-palacinke.jpg',
  'Banana bread': 'banana-bread.jpg',
};
