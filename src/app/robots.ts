import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/assets/Sertifikat/"],
      },
    ],
    sitemap: "https://portfolio-yazid-ardani.vercel.app/sitemap.xml",
  };
}

