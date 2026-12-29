"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useLightbox } from "@/context/PortfolioContext";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), {
  ssr: false,
});

export default function LazyLightbox() {
  const { lightboxSrc } = useLightbox();
  const [hasOpened, setHasOpened] = useState(false);

  useEffect(() => {
    if (lightboxSrc && !hasOpened) {
      setHasOpened(true);
    }
  }, [lightboxSrc, hasOpened]);

  if (!hasOpened && !lightboxSrc) return null;
  return <ImageLightbox />;
}

