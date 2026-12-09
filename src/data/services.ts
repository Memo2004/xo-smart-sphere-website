// Service structure. Their text lives in messages/*.json under "services.items.<slug>".

export const serviceGroups = ["comfort", "entertainment", "security"] as const;
export type ServiceGroup = (typeof serviceGroups)[number];

export const serviceSlugs = [
  "lighting-control",
  "ac-control",
  "shading-control",
  "home-theater",
  "sound-system",
  "surveillance-camera",
  "intrusion-alarm",
  "smart-lock",
] as const;
export type ServiceSlug = (typeof serviceSlugs)[number];

export type Service = {
  slug: ServiceSlug;
  group: ServiceGroup;
  image: string;
  /** object-position so the device stays in frame when cropped. */
  focus?: string;
};

export const services: readonly Service[] = [
  { slug: "lighting-control", group: "comfort", image: "/images/service-lighting-control.jpg", focus: "50% 40%" },
  { slug: "ac-control", group: "comfort", image: "/images/service-ac-control.jpg", focus: "50% 20%" },
  { slug: "shading-control", group: "comfort", image: "/images/service-shading-control.jpg", focus: "60% 40%" },
  { slug: "home-theater", group: "entertainment", image: "/images/service-home-theater.jpg", focus: "65% 45%" },
  { slug: "sound-system", group: "entertainment", image: "/images/service-sound-system.jpg", focus: "40% 25%" },
  { slug: "surveillance-camera", group: "security", image: "/images/service-surveillance-camera.jpg", focus: "75% 25%" },
  { slug: "intrusion-alarm", group: "security", image: "/images/service-intrusion-alarm.jpg", focus: "38% 45%" },
  { slug: "smart-lock", group: "security", image: "/images/service-smart-lock.jpg", focus: "57% 45%" },
];

export function isServiceSlug(value: unknown): value is ServiceSlug {
  return typeof value === "string" && (serviceSlugs as readonly string[]).includes(value);
}

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function servicesInGroup(group: ServiceGroup): Service[] {
  return services.filter((s) => s.group === group);
}

export function siblingServices(slug: ServiceSlug): Service[] {
  const current = getService(slug);
  if (!current) return [];
  return services.filter((s) => s.group === current.group && s.slug !== slug).slice(0, 2);
}

export const segments = [
  { key: "homes", image: "/images/segment-homes.jpg", focus: "50% 50%" },
  { key: "villas", image: "/images/segment-villas.jpg", focus: "45% 50%" },
  { key: "offices", image: "/images/segment-offices.jpg", focus: "45% 50%" },
  { key: "shops", image: "/images/segment-shops.jpg", focus: "60% 50%" },
] as const;
