"use client";

import dynamic from "next/dynamic";

const ImageLightbox = dynamic(() => import("@/components/ImageLightbox"), {
  ssr: false,
});

export default function LazyLightbox() {
  return <ImageLightbox />;
}

