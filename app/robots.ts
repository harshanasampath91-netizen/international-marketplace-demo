import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl =
    process.env.NEXT_PUBLIC_APP_URL || process.env.URL || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/products", "/stores", "/store/"],
      disallow: ["/admin", "/seller/dashboard", "/api/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
