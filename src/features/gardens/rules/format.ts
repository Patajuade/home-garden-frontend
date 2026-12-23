import type { Garden } from "@/types/api";

export function formatCoordinates({
  latitude,
  longitude,
}: Pick<Garden, "latitude" | "longitude">) {
  if (latitude === null || longitude === null) return null;
  return `${latitude}, ${longitude}`;
}
