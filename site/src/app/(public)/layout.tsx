"use client";

import { usePathname } from "next/navigation";
import { TopNav } from "@/components/navigation/top-nav";
import { Footer } from "@/components/navigation/footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Key on pathname forces full unmount/remount of children on route change.
  // This is necessary because framer-motion's internal animation state
  // (whileInView, initial) doesn't reset on Next.js client-side back-navigation,
  // leaving elements stuck at opacity:0. The key change destroys and recreates
  // the entire page component, giving framer-motion a fresh start.
  const pathname = usePathname();

  return (
    <>
      <TopNav />
      <div key={pathname}>
        {children}
      </div>
      <Footer />
    </>
  );
}
