import { TopNav } from "@/components/navigation/top-nav";
import { Footer } from "@/components/navigation/footer";

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f4ed] text-[#0f2331] selection:bg-[#b3381c] selection:text-white">
      <TopNav />
      <div className="flex-1 os-shell w-full">{children}</div>
      <Footer />
    </div>
  );
}
