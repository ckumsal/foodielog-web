import Explorer from "./components/Explorer";
import { getPublicMapDishes } from "@/lib/publicMapDishes";

export const dynamic = "force-dynamic";

// Highlight a mix of public posts. A private or deleted post drops out automatically.
const picks = [
  "Khao Soi",
  "Fiesta Burger",
  "Strawberry Danish pastry",
  "Octopus",
  "Pizza Margherita with cherry tomatoes and burrata",
  "Avocado Toast With Poached Eggs",
  "Lobster roll",
  "Fıstıklı Baklava",
  "Salmon Bao Ban",
  "Wiener Schnitzel",
  "Pastel de nata",
  "Spicy Rigatoni",
];

export default async function Home() {
  const dishes = await getPublicMapDishes();
  const featured = picks.map((name) => dishes.find((dish) => dish.dish_name === name));
  const ordered = new Set([...featured.filter((dish) => dish !== undefined), ...dishes]);
  return <Explorer dishes={Array.from(ordered)} />;
}
