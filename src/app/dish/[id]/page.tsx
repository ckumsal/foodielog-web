import type { Metadata } from "next";
import DishAppLink from "@/app/components/DishAppLink";
import SiteHeader from "@/app/components/SiteHeader";
import { SaveButton } from "@/app/components/Saved";
import DishPhoto from "@/app/components/DishPhoto";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { appStoreURL } from "@/lib/appStore";
import { getPublicMapDish } from "@/lib/publicMapDishes";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

type DishSharePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export async function generateMetadata({ params }: DishSharePageProps): Promise<Metadata> {
  const { id } = await params;
  const dish = await getPublicMapDish(id);

  if (!dish) {
    return {
      title: "Dish not found",
      description: "This public FoodieLog dish is not available.",
    };
  }

  const description =
    [dish.restaurant_name, dish.city, dish.country].filter(Boolean).join(" · ") ||
    "Discovered on FoodieLog";

  const canonical = `/dish/${dish.dish_post_id}`;
  return {
    title: `${dish.dish_name} at ${dish.restaurant_name}`,
    description,
    alternates: { canonical },
    openGraph: {
      title: `${dish.dish_name} at ${dish.restaurant_name}`,
      description,
      url: canonical,
      siteName: "FoodieLog",
      type: "website",
      images: [
        {
          url: dish.photo_url,
          alt: dish.dish_name,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${dish.dish_name} at ${dish.restaurant_name}`,
      description,
      images: [dish.photo_url],
    },
  };
}

export default async function DishSharePage({ params }: DishSharePageProps) {
  const { id } = await params;
  const dish = await getPublicMapDish(id);
  const appDeepLink = `foodielog://dish/${encodeURIComponent(id)}`;

  if (!dish) {
    return (
      <>
        <SiteHeader />
        <main className="empty">
          <h1>This public dish is not available.</h1>
          <p>It may have been removed or changed to private.</p>
          <Link className="button" href="/">
            Explore dishes
          </Link>
        </main>
      </>
    );
  }

  const locationLabel = [dish.city, dish.country].filter(Boolean).join(", ");

  return (
    <>
      <SiteHeader />
      <main className="wrap preview-page">
        <div className="photo">
          <DishPhoto src={dish.photo_url} alt={dish.dish_name} large />
          <SaveButton id={dish.dish_post_id} name={dish.dish_name} />
        </div>
        <section>
          {locationLabel && (
            <p className="location">
              <MapPin size={19} />
              {locationLabel}
            </p>
          )}
          <h1>{dish.dish_name}</h1>
          <p className="restaurant-name">{dish.restaurant_name}</p>
          <div className="preview-actions">
            <DishAppLink href={appDeepLink} />
            <a className="pill" href={appStoreURL}>
              App Store
            </a>
          </div>
        </section>
      </main>
    </>
  );
}
