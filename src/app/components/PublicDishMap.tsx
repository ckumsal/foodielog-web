"use client";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import L from "leaflet";
import "leaflet.markercluster";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import type { PublicMapDish } from "@/lib/publicMapDishes";
import DishPhoto from "./DishPhoto";

export default function PublicDishMap({ dishes }: { dishes: PublicMapDish[] }) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [selected, select] = useState<PublicMapDish>();

  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const map = L.map(el, {
      minZoom: 1,
      maxZoom: 18,
      zoomControl: false,
      zoomSnap: 0.25,
      worldCopyJump: true,
    });
    mapRef.current = map;
    L.control.zoom({ position: "topright" }).addTo(map);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);
    map.on("click", () => select(undefined));
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(el);
    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const group = new L.MarkerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 52,
      spiderfyDistanceMultiplier: 1.6,
      iconCreateFunction: (cluster) =>
        L.divIcon({
          className: "dish-cluster",
          html: String(cluster.getChildCount()),
          iconSize: [44, 44],
        }),
    });
    const markers = dishes.map((dish) => {
      const icon = document.createElement("span");
      icon.className = "pin-content";
      if (!/\.hei[cf]/i.test(dish.photo_url)) {
        const photo = document.createElement("img");
        photo.alt = "";
        photo.loading = "lazy";
        photo.src = dish.photo_url;
        photo.onerror = () => photo.remove();
        icon.append(photo);
      }
      const title = dish.dish_name + " at " + dish.restaurant_name;
      return L.marker([dish.latitude, dish.longitude], {
        icon: L.divIcon({ className: "dish-pin", html: icon, iconSize: [46, 46] }),
        title,
      })
        .on("add", (event) => event.target.getElement()?.setAttribute("aria-label", title))
        .on("click", () => select(dish));
    });
    group.addLayers(markers);
    map.fitBounds(group.getBounds(), { padding: [38, 38], maxZoom: 15, animate: false });
    group.addTo(map);
    return () => {
      map.removeLayer(group);
    };
  }, [dishes]);

  return (
    <section className="map-stage" aria-label="Public dish map">
      <div ref={container} className="map-canvas" />
      {selected && dishes.includes(selected) && (
        <article className="map-card">
          <button aria-label="Close dish" onClick={() => select(undefined)}>
            <X size={18} />
          </button>
          <Link href={"/dish/" + selected.dish_post_id}>
            <div className="photo">
              <DishPhoto src={selected.photo_url} alt="" />
            </div>
            <h2>{selected.dish_name}</h2>
            <p>
              {[selected.restaurant_name, selected.city, selected.country]
                .filter(Boolean)
                .join(" · ")}
            </p>
            <strong>
              View dish <ArrowUpRight size={16} />
            </strong>
          </Link>
        </article>
      )}
    </section>
  );
}
