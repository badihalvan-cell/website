export type ProductView = {
  id: string;
  name: string;
  slug: string;
  price: number;
  stock: number;
  images: string[];
  phoneModels: string[];
  featured: boolean;
  ratingAvg: number;
  ratingCount: number;
  categoryName?: string | null;
};
