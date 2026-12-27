"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  CakeSlice,
  ChevronDown,
  Coffee,
  Fish,
  Hamburger,
  MapPin,
  Pizza,
  Salad,
  Search,
  SlidersHorizontal,
  Soup,
  Utensils,
  X,
} from "lucide-react";
import type { PublicMapDish } from "@/lib/publicMapDishes";
import SiteHeader, { type View } from "./SiteHeader";
import DishPhoto from "./DishPhoto";
import { SaveButton, useSaved } from "./Saved";

const PublicDishMap = dynamic(() => import("./PublicDishMap"), {
  ssr: false,
  loading: () => <div className="map-stage empty">Loading map…</div>,
});

// The public view provides dish names but no category or cuisine column.
const categories = [
  { name: "All dishes", Icon: Utensils, pattern: /.*/ },
  { name: "Pizza", Icon: Pizza, pattern: /pizza/ },
  { name: "Burgers", Icon: Hamburger, pattern: /burger/ },
  {
    name: "Noodles",
    Icon: Soup,
    pattern: /noodle|noddle|ramen|udon|khao soi|linguine|tagliatelle|spaghetti|rigatoni/,
  },
  {
    name: "Seafood",
    Icon: Fish,
    pattern:
      /seafood|fish|shrimp|prawn|lobster|squid|mussel|oyster|langoustine|octopus|calamari|salmon|tuna|herring|sushi|seabass|sea bass|ceviche|haddock|cod\b|hake|vongole|balik|levrek|kalamar|bacalhau/,
  },
  { name: "Salads", Icon: Salad, pattern: /salad|salata/ },
  {
    name: "Desserts",
    Icon: CakeSlice,
    pattern:
      /sorbet|cookie|cake|custard|ice crea|gelato|pudding|cannoli|pavlova|tart\b|donut|baklava|halva|mousse|panna ?cotta|pastry|danish|nata\b|mille-feuille|strudel|creme caramel|beignet|muhall|tatlisi|kadayif|loukoumades/,
  },
  {
    name: "Drinks",
    Icon: Coffee,
    pattern: /coffee|cappuccino|margarita|lemonade|ayran|almdudler|baltas/,
  },
];

function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("ı", "i");
}

const batch = 16;
export default function Explorer({ dishes }: { dishes: PublicMapDish[] }) {
  const params = useSearchParams();
  const tab = params.get("view");
  const view: View = tab === "map" || tab === "saved" ? tab : "explore";
  const saved = useSaved();
  const dialog = useRef<HTMLDialogElement>(null);
  const results = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categories[0]);
  const [country, setCountry] = useState("");
  const [sort, setSort] = useState("");
  const [limit, setLimit] = useState(batch);

  function reset() {
    setQuery("");
    setCategory(categories[0]);
    setCountry("");
    setSort("");
    setLimit(batch);
  }

  function navigate(next: View, clear = false) {
    if (clear || view === "saved" || next === "saved" || next === view) reset();
    if (next !== view)
      window.history.pushState(null, "", next === "explore" ? "/" : "/?view=" + next);
    window.scrollTo(0, 0);
  }

  const countries = useMemo(
    () => Array.from(new Set(dishes.flatMap((d) => d.country || []))).sort(),
    [dishes],
  );
  const matches = useMemo(() => {
    const words = fold(query.trim()).split(/\s+/);
    const filtered = dishes.filter((dish) => {
      if (view === "saved" && !saved.has(dish.dish_post_id)) return false;
      if (country && dish.country !== country) return false;
      if (!category.pattern.test(fold(dish.dish_name))) return false;
      const search = fold(
        [dish.dish_name, dish.restaurant_name, dish.city, dish.country].join(" "),
      );
      return words.every((word) => search.includes(word));
    });
    if (sort === "name") filtered.sort((a, b) => a.dish_name.localeCompare(b.dish_name, "en"));
    if (sort === "city") filtered.sort((a, b) => (a.city || "").localeCompare(b.city || "", "en"));
    return filtered;
  }, [query, category, sort, country, view, saved, dishes]);

  const searching = Boolean(query || country || sort || category !== categories[0]);
  const filterCount = Number(!!country) + Number(!!sort);
  const searchBar = (
    <form
      role="search"
      className="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (!query.trim()) {
          event.currentTarget.querySelector("input")?.focus();
          return;
        }
        event.currentTarget.querySelector("input")?.blur();
        results.current?.scrollIntoView({ block: "start" });
      }}
    >
      <Search size={22} />
      <input
        aria-label="Search dishes, restaurants, or cities"
        value={query}
        placeholder="Search dishes, restaurants, cities"
        onChange={(event) => {
          setQuery(event.target.value);
          setLimit(batch);
        }}
      />
      {query && (
        <button type="button" aria-label="Clear search" onClick={() => setQuery("")}>
          <X size={19} />
        </button>
      )}
      <button type="submit" className="submit-search" aria-label="Search">
        <ArrowRight size={23} />
      </button>
    </form>
  );

  return (
    <>
      <SiteHeader active={view} onNavigate={navigate} />
      <main className="wrap explorer">
        {view === "explore" ? (
          <section className="hero">
            <Image src="/pappardelle.webp" alt="" fill preload unoptimized />
            <h1>
              Find your next
              <br />
              <em>favorite dish.</em>
            </h1>
            {searchBar}
          </section>
        ) : (
          <section className="view-head">
            <div>
              <h1>{view === "map" ? "Dish map" : "Saved dishes"}</h1>
              {view === "saved" && <p>Bookmarks are saved in this browser.</p>}
            </div>
            {searchBar}
          </section>
        )}

        <div className="toolbar" ref={results}>
          <div className="categories" role="group" aria-label="Dish categories">
            {categories.map((item) => (
              <button
                key={item.name}
                className="pill"
                aria-pressed={item === category}
                onClick={(event) => {
                  setCategory(item);
                  setLimit(batch);
                  event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                }}
              >
                <item.Icon size={18} />
                {item.name}
              </button>
            ))}
          </div>
          <button
            className="pill filters"
            onClick={() => {
              dialog.current?.querySelector("form")?.reset();
              dialog.current?.showModal();
            }}
            aria-haspopup="dialog"
            aria-label="Filters"
          >
            <SlidersHorizontal size={18} />
            <span>Filters</span>
            {filterCount > 0 && <b>{filterCount}</b>}
          </button>
        </div>
        <dialog ref={dialog} aria-labelledby="filter-title">
          <form
            key={country + sort}
            onSubmit={(event) => {
              event.preventDefault();
              const form = new FormData(event.currentTarget);
              setCountry(String(form.get("country")));
              setSort(String(form.get("sort")));
              setLimit(batch);
              dialog.current?.close();
            }}
          >
            <div className="filter-head">
              <h2 id="filter-title">Filters</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => dialog.current?.close()}
              >
                <X />
              </button>
            </div>
            <label>
              Country
              <select name="country" defaultValue={country}>
                <option value="">All countries</option>
                {countries.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label>
              Sort by
              <select name="sort" defaultValue={sort}>
                <option value="">Featured</option>
                <option value="name">Dish name (A–Z)</option>
                <option value="city">City (A–Z)</option>
              </select>
            </label>
            <div className="filter-actions">
              <button
                type="button"
                className="text-action"
                onClick={() => {
                  setCountry("");
                  setSort("");
                  dialog.current?.close();
                }}
              >
                Clear filters
              </button>
              <button className="button">Apply filters</button>
            </div>
          </form>
        </dialog>

        {searching && (
          <div className="summary">
            <span role="status">
              {matches.length} {matches.length === 1 ? "dish" : "dishes"}
              {query && <> for “{query}”</>}
              {country && " in " + country}
            </span>
            <button className="text-action" onClick={reset}>
              Clear all
            </button>
          </div>
        )}

        {!dishes.length ? (
          <section className="empty">
            <Utensils />
            <h2>Dishes are unavailable right now</h2>
            <button className="button" onClick={() => window.location.reload()}>
              Try again
            </button>
          </section>
        ) : !matches.length ? (
          <section className="empty">
            {searching ? (
              <>
                <Search />
                <h2>No dishes found</h2>
                <p>Try another dish, restaurant, or city.</p>
              </>
            ) : (
              <>
                <Bookmark />
                <h2>No saved dishes yet</h2>
                <p>Tap the bookmark on a dish to save it here.</p>
                <button className="button" onClick={() => navigate("explore")}>
                  Explore dishes
                </button>
              </>
            )}
          </section>
        ) : view === "map" ? (
          <PublicDishMap dishes={matches} />
        ) : (
          <>
            <div className="dish-grid">
              {matches.slice(0, limit).map((dish, index) => (
                <article className="dish" key={dish.dish_post_id}>
                  <Link href={"/dish/" + dish.dish_post_id} prefetch={false}>
                    <div className="photo">
                      <DishPhoto src={dish.photo_url} alt="" eager={index < 4} />
                    </div>
                    <h2>{dish.dish_name}</h2>
                    <p>{dish.restaurant_name}</p>
                    {(dish.city || dish.country) && (
                      <p className="location">
                        <MapPin size={15} />
                        {[dish.city, dish.country].filter(Boolean).join(", ")}
                      </p>
                    )}
                  </Link>
                  <SaveButton id={dish.dish_post_id} name={dish.dish_name} />
                </article>
              ))}
            </div>
            {matches.length > limit && (
              <button className="pill more" onClick={() => setLimit(limit + batch)}>
                Show more dishes <ChevronDown size={18} />
              </button>
            )}
          </>
        )}
      </main>
    </>
  );
}
