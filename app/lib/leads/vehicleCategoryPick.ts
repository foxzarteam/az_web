type Listener = (value: string) => void;

export const USED_CAR_CATEGORY = "used_car";

let current = "new_car";
const listeners = new Set<Listener>();

export function isUsedCarCategory(value: string): boolean {
  return value.trim().toLowerCase() === USED_CAR_CATEGORY;
}

/** General vehicle-loan form never uses used-car extras — those live on /products/loan-against-car. */
export function publicVehicleCategory(value: string): string {
  const next = value.trim();
  if (!next || isUsedCarCategory(next)) return "new_car";
  return next;
}

export function getVehicleCategoryPick(): string {
  return current;
}

export function setVehicleCategoryPick(value: string): void {
  const next = value.trim();
  if (!next || next === current) return;
  current = next;
  listeners.forEach((listener) => listener(current));
}

export function subscribeVehicleCategoryPick(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
