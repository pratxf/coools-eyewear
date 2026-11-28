export const frames = [
  {
    id: "afterimage",
    name: "Afterimage",
    color: "Electric Blue",
    price: 145,
    image: "/images/afterimage.webp",
    swatch: "#244bfa",
    shape: "Sculpted rectangle",
    description: "A low, curved silhouette in high-gloss cobalt. The one that started it all.",
  },
  {
    id: "daytrip",
    name: "Daytrip",
    color: "Amber Tortoise",
    price: 135,
    image: "/images/daytrip.webp",
    swatch: "#974b2a",
    shape: "Soft square",
    description: "A warm tortoise finish and generous proportions, made for afternoons that run long.",
  },
  {
    id: "lowtide",
    name: "Low Tide",
    color: "Glacier",
    price: 155,
    image: "/images/lowtide.webp",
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
    swatch: "#151819",
    shape: "Narrow rectangle",
    description: "A sharp, all-black frame with a narrow profile and smoky lenses.",
  },
] as const;

export type Frame = (typeof frames)[number];
export type FrameId = Frame["id"];

export const price = (amount: number) => `$${amount.toFixed(2)}`;

export const chapters = [
  {
    label: "Open air",
    title: "Take the long way.",
    image: "/images/campaign.webp",
    alt: "Person in sunglasses by an open-top car on the coast",
  },
  {
    label: "Blue hour",
    title: "Stay out later.",
    image: "/images/hero.webp",
    alt: "Blue-lit portrait in cobalt sunglasses",
  },
  {
    label: "In focus",
    title: "Leave an afterimage.",
    image: "/images/detail.webp",
    alt: "Close-up of a sculpted cobalt sunglasses frame",
  },
];
