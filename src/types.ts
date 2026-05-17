export interface ItineraryItem {
  time: string;
  activity: string;
  description?: string;
  image?: string;
  location?: string;
  hours?: string;
  address?: string;
  notes?: string;
}

export interface DayPlan {
  date: string;
  title: string;
  items: ItineraryItem[];
}

export type Category = "Mont-bell" | "Oakley" | "超市" | "彩妝" | "LUMINE EST" | "Other";

export interface ShoppingItem {
  id: string;
  name: string;
  imageUrl?: string;
  category: Category;
  description?: string;
  price?: string;
  userId: string;
  createdAt: any; // Firebase Timestamp or string
}
