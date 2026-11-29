export const frames = [
  {
    id: "afterimage",
    name: "Afterimage",
    color: "Electric Blue",
    price: 145,
    image: "/images/afterimage.webp",
    campaignImage: "/images/collection-afterimage.webp?v=studio-cast",
    swatch: "#244bfa",
    shape: "Sculpted rectangle",
    description: "A low, curved frame in high-gloss cobalt.",
  },
  {
    id: "daytrip",
    name: "Daytrip",
    color: "Amber Tortoise",
    price: 135,
    image: "/images/daytrip.webp",
    campaignImage: "/images/collection-daytrip.webp?v=studio-cast",
    swatch: "#974b2a",
    shape: "Soft square",
    description: "A generous square frame in warm tortoiseshell.",
  },
  {
    id: "lowtide",
    name: "Low Tide",
    color: "Glacier",
    price: 155,
    image: "/images/lowtide.webp",
    campaignImage: "/images/collection-lowtide.webp?v=studio-cast",
    swatch: "#a9bbd4",
    shape: "Sport wrap",
    description: "A translucent ice-blue frame with a close, sweeping fit.",
  },
  {
    id: "nightshift",
    name: "Nightshift",
    color: "Onyx",
    price: 145,
    image: "/images/nightshift.webp",
    campaignImage: "/images/collection-nightshift.webp?v=studio-cast",
    swatch: "#151819",
    shape: "Narrow rectangle",
    description: "A sharp, all-black frame with a narrow profile and smoky lenses.",
  },
] as const;

export type Frame = (typeof frames)[number];
export type FrameId = Frame["id"];

export const price = (amount: number) => `$${amount.toFixed(2)}`;

export const campaignCards = [
  {
    id: "afterimage",
    image: "/images/campaign-afterimage.webp",
    alt: "Cobalt wraparound sunglasses on brushed metal with rippling blue reflections",
  },
  {
    id: "daytrip",
    image: "/images/campaign-daytrip.webp",
    alt: "Woman in amber tortoiseshell sunglasses beside a sunlit stone building",
  },
  {
    id: "nightshift",
    image: "/images/campaign-nightshift.webp",
    alt: "Glossy black sunglasses on a pale stone ledge with a long diagonal shadow",
  },
  {
    id: "low-tide",
    image: "/images/campaign-low-tide.webp",
    alt: "Man in translucent glacier-blue sunglasses by a cobalt-tiled pool",
  },
] as const;

export const chapters = [
  {
    label: "Open air",
    image: "/images/campaign.webp",
    alt: "Person in sunglasses by an open-top car on the coast",
  },
  {
    label: "Blue hour",
    image: "/images/hero.webp",
    alt: "Blue-lit portrait in cobalt sunglasses",
  },
  {
    label: "In focus",
    image: "/images/detail.webp",
    alt: "Close-up of a sculpted cobalt sunglasses frame",
  },
];
