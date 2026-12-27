"use client";

import { usePathname } from "next/navigation";
import { TopNav } from "@/components/navigation/top-nav";
import { Footer } from "@/components/navigation/footer";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen flex-col bg-[#fbfaf7] text-[#151515] selection:bg-[#b72c07] selection:text-white">
      <TopNav />
      <div key={pathname} className="flex-1 os-shell w-full">
        {children}
      </div>
      <Footer />
    </div>
  );
}
