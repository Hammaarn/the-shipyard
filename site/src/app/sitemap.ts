import type { MetadataRoute } from "next";
import { getCommunitySnapshot } from "@/lib/server/community-repo";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const snap = await getCommunitySnapshot();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/home`, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/bygg`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/medlemmar`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/uppdrag`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/om-integritet`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/sign-in`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
  ];

  const memberRoutes: MetadataRoute.Sitemap = snap.members
    .filter((m) => m.visibility === "public")
    .map((m) => ({
      url: `${siteUrl}/u/${encodeURIComponent(m.discordUsername)}`,
      lastModified: new Date(m.updatedAt || now),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

  return [...staticRoutes, ...memberRoutes];
}
