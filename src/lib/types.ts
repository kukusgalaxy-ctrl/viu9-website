export type FaceShape = "round" | "oval" | "square" | "heart" | "oblong";

export type FrameShape =
  | "rectangle"
  | "round"
  | "cat-eye"
  | "aviator"
  | "wayfarer"
  | "geometric";

export type Material = "acetate" | "metal" | "tr90" | "titanium";

export type Gender = "men" | "women" | "unisex" | "kids";

export type Category =
  | "eyeglasses"
  | "sunglasses"
  | "screen-glasses"
  | "kids"
  | "parts";

export type PartCategory =
  | "nose-pads"
  | "temples"
  | "screws-hinges"
  | "cases"
  | "cleaning"
  | "straps-clips";

export interface FrameColor {
  name: string;
  hex: string;
  lensTint?: string;
  rimStyle?: "solid" | "tortoise" | "clear" | "brushed";
}

export interface Product {
  id: string;
  slug: string;
  sku: string;
  name: string;
  tagline: string;
  category: Category;
  partCategory?: PartCategory;
  shape: FrameShape;
  material: Material;
  gender: Gender;
  size: {
    lens: number;
    bridge: number;
    temple: number;
    label: "S" | "M" | "L";
  };
  weightGrams: number;
  suits: FaceShape[];
  colors: FrameColor[];
  price: number;
  compareAt: number;
  wholesale: {
    price: number;
    moq: number;
    packSize: number;
  };
  dropId?: string;
  featured?: boolean;
  bestseller?: boolean;
  shipsToday: boolean;
  rating: number;
  reviews: number;
  description: string;
  highlights: string[];
  compatibleParts?: string[];
  /** Optional real image URL; falls back to dynamic vector studio visual */
  imageUrl?: string;
}

export interface LensOption {
  id: string;
  type: "zero-power" | "single-vision" | "progressive" | "bifocal";
  brand: string;
  tier: string;
  index: string;
  tagline: string;
  features: string[];
  price: number;
  warranty: string;
  recommended?: boolean;
}

export interface PrescriptionEye {
  sph: string;
  cyl: string;
  axis: string;
  add?: string;
}

export interface Prescription {
  right: PrescriptionEye;
  left: PrescriptionEye;
  pd: string;
  patientName?: string;
  notes?: string;
}

export interface CartLine {
  id: string;
  productSlug: string;
  color: string;
  qty: number;
  unitPrice: number;
  isWholesale?: boolean;
  lens?: {
    optionId: string;
    optionLabel: string;
    lensBrand: string;
    lensPrice: number;
    prescription?: Prescription | "upload-later" | "email-later";
  };
}

export interface Drop {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  status: "live" | "upcoming" | "archive";
  endsAt: string;
  batchSize: number;
  claimed: number;
  productSlugs: string[];
}

export interface ProductFilter {
  category?: Category;
  shape?: FrameShape[];
  face?: FaceShape[];
  material?: Material[];
  gender?: Gender[];
  size?: ("S" | "M" | "L")[];
  color?: string[];
  minPrice?: number;
  maxPrice?: number;
  shipsToday?: boolean;
  query?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "rating" | "newest";
}

export interface SampleOrder {
  id: string;
  date: string;
  status: "Delivered" | "In Quality Check" | "Shipped";
  items: { name: string; color: string; lens?: string; price: number; qty: number }[];
  total: number;
  trackingId: string;
}
