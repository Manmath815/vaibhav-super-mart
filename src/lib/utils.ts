import type { OrderStatus, StoreSettings } from '../types';

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function discountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${time}${rand}`;
}

export function isStoreOpenNow(openingHour: string, closingHour: string): boolean {
  const now = new Date();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const [oh, om] = openingHour.split(':').map(Number);
  const [ch, cm] = closingHour.split(':').map(Number);
  const openMins = oh * 60 + (om || 0);
  const closeMins = ch * 60 + (cm || 0);
  return currentMins >= openMins && currentMins <= closeMins;
}

export function formatTime12h(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m || 0).padStart(2, '0')} ${suffix}`;
}

export function formatDateShort(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return iso;
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function getOrderStatusMeta(status: OrderStatus): {
  label: string;
  labelMr: string;
  bg: string;
  text: string;
  step: number;
} {
  switch (status) {
    case 'placed':
      return { label: 'Order Placed', labelMr: 'ऑर्डर नोंदवली', bg: 'bg-amber-50', text: 'text-amber-700', step: 0 };
    case 'confirmed':
      return { label: 'Confirmed', labelMr: 'पुष्टी झाली', bg: 'bg-sky-50', text: 'text-sky-700', step: 1 };
    case 'packing':
      return { label: 'Packing Fresh Items', labelMr: 'पॅकिंग सुरू आहे', bg: 'bg-indigo-50', text: 'text-indigo-700', step: 2 };
    case 'out_for_delivery':
      return { label: 'Out for Delivery', labelMr: 'डिलिव्हरीसाठी निघाली', bg: 'bg-limefresh-100', text: 'text-forest-800', step: 3 };
    case 'delivered':
      return { label: 'Delivered', labelMr: 'पोहोचवली', bg: 'bg-forest-50', text: 'text-forest-700', step: 4 };
    case 'cancelled':
      return { label: 'Cancelled', labelMr: 'रद्द केली', bg: 'bg-red-50', text: 'text-red-700', step: -1 };
  }
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}?text=${encodeURIComponent(message)}`;
}

export function calculateDelivery(subtotal: number, settings: StoreSettings): {
  deliveryFee: number;
  freeDeliveryRemaining: number;
  belowMinimum: boolean;
  minimumRemaining: number;
} {
  const belowMinimum = subtotal > 0 && subtotal < settings.minOrderAmount;
  const minimumRemaining = Math.max(0, settings.minOrderAmount - subtotal);
  const freeDeliveryRemaining = Math.max(0, settings.freeDeliveryThreshold - subtotal);
  const deliveryFee =
    subtotal === 0 ? 0 : subtotal >= settings.freeDeliveryThreshold ? 0 : settings.deliveryFee;
  return { deliveryFee, freeDeliveryRemaining, belowMinimum, minimumRemaining };
}

export async function hashPassword(password: string, salt = 'vaibhav-mart-v1'): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${salt}:${password}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Minimal deterministic fallback
  let hash = 0;
  const str = `${salt}:${password}`;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return `fb-${Math.abs(hash).toString(16)}`;
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function exportToCsv(filename: string, rows: Record<string, string | number | boolean | undefined>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((h) => {
          const val = row[h] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    ),
  ].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/** Resize uploaded image in browser to keep localStorage lightweight & fast */
export function readImageAsDataUrl(file: File, maxDim = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve(String(reader.result));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/webp', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
