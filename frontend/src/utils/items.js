import {
  LayoutGrid,
  BookOpen,
  Laptop,
  Bike,
  Armchair,
  Volleyball,
  Boxes,
} from "lucide-react";
export const categories = {
  All: LayoutGrid,
  Books: BookOpen,
  Electronics: Laptop,
  Cycles: Bike,
  Hostel: Armchair,
  Sports: Volleyball,
  Other: Boxes,
};
export const conditions = ["Like new", "Good", "Fair"];
export const money = (value) => "₹" + value.toLocaleString("en-IN");
export function age(created) {
  const minutes = Math.max(0, Math.floor((Date.now() / 1000 - created) / 60));
  return minutes < 1
    ? "Just now"
    : minutes < 60
      ? minutes + "m ago"
      : minutes < 1440
        ? Math.floor(minutes / 60) + "h ago"
        : Math.floor(minutes / 1440) + "d ago";
}
