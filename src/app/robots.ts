import { MetadataRoute } from "next";
import { brand } from "@/lib/brand";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = brand.url;

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin/", // Partner portal - login-required, no indexing
          "/api/",
          "/case/", // Private case status pages
          "/_next/",
          "/icon",
          "/apple-icon",
          "/opengraph-image",
          "/twitter-image",
        ],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: [
          "/admin/",
          "/api/",
          "/case/",
          "/_next/",
          "/icon",
          "/apple-icon",
          "/opengraph-image",
          "/twitter-image",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
