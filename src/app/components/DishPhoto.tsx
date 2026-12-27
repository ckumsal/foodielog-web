"use client";

import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useEffect, useState } from "react";

type Props = { src: string; alt: string; large?: boolean; eager?: boolean };

export default function DishPhoto(props: Props) {
  return <Photo key={props.src} {...props} />;
}

function Photo({ src, alt, large, eager }: Props) {
  const [failed, setFailed] = useState(false);
  const [converted, setConverted] = useState<string>();
  const heic = /\.hei[cf](?:\?|$)/i.test(src);

  // Let Safari display HEIC natively. Only load the decoder if that fails.
  useEffect(() => {
    if (!failed || !heic) return;
    const controller = new AbortController();
    let url: string | undefined;
    async function convert() {
      const response = await fetch(src, { signal: controller.signal });
      if (!response.ok) return;
      const blob = await response.blob();
      const { heicTo } = await import("heic-to/next");
      if (controller.signal.aborted) return;
      const jpeg = await heicTo({ blob, type: "image/jpeg", quality: 0.85 });
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(jpeg);
      setConverted(url);
    }
    convert().catch(() => {
      /* Keep the unavailable image indicator. */
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [src, failed, heic]);

  if (failed && !converted)
    return <ImageOff className="missing-image" aria-label="Photo unavailable" />;
  return (
    <Image
      fill
      src={converted ?? src}
      alt={alt}
      unoptimized={heic}
      sizes={
        large
          ? "(max-width: 760px) 100vw, 600px"
          : "(max-width: 670px) 48vw, (max-width: 1000px) 32vw, 360px"
      }
      loading={large || eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
    />
  );
}
