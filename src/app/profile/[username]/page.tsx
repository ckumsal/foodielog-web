import SiteHeader from "@/app/components/SiteHeader";
import DishPhoto from "@/app/components/DishPhoto";
import Image from "next/image";
import type { Metadata } from "next";
import { getProfileShareDataByUsername } from "@/lib/getProfileShareDataByUsername";

export const dynamicParams = true;
export const dynamic = "force-dynamic";

type ProfileSharePageProps = {
  params: Promise<{
    username: string;
  }>;
};

export async function generateMetadata({ params }: ProfileSharePageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getProfileShareDataByUsername(username);
  const title =
    profile.source === "real" ? `${profile.displayName} on FoodieLog` : "FoodieLog Profile";
  const description =
    profile.source === "real"
      ? `${profile.stats.dishes} dishes • ${profile.stats.cuisines} cuisines • ${profile.stats.countries} countries`
      : "A culinary passport on FoodieLog.";
  const image = profile.avatarURL || `/profile/${username}/opengraph-image`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/profile/${username}`,
      type: "website",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function ProfileSharePage({ params }: ProfileSharePageProps) {
  const { username } = await params;
  const profile = await getProfileShareDataByUsername(username);

  return (
    <>
      <SiteHeader />
      <main className="profile wrap">
        <section className="identity">
          {profile.avatarURL ? (
            <Image src={profile.avatarURL} width={88} height={88} alt="" unoptimized />
          ) : (
            <span>{profile.displayName.charAt(0)}</span>
          )}
          <div>
            <h1>{profile.displayName}</h1>
            <p>
              @{profile.username}
              {profile.homeCity && " · " + profile.homeCity}
            </p>
            {profile.culinaryRankTitle && <strong>{profile.culinaryRankTitle}</strong>}
          </div>
        </section>
        {profile.source === "real" ? (
          <dl>
            {Object.entries(profile.stats).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p>This profile is unavailable.</p>
        )}
        {profile.signatureDishes.length > 0 && (
          <section>
            <h2>Signature dishes</h2>
            {profile.signatureDishes.map((dish) => (
              <div key={dish.id} className="signature">
                {dish.imageURL && (
                  <div className="photo">
                    <DishPhoto src={dish.imageURL} alt="" />
                  </div>
                )}
                <div>
                  <h3>{dish.dishName}</h3>
                  <p>{[dish.restaurantName, dish.city].filter(Boolean).join(" · ")}</p>
                </div>
              </div>
            ))}
          </section>
        )}
        <a className="button" href={"foodielog://profile/" + encodeURIComponent(profile.username)}>
          Open in FoodieLog
        </a>
      </main>
    </>
  );
}
