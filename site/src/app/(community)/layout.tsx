import { TopNav } from "@/components/navigation/top-nav";
import { Footer } from "@/components/navigation/footer";

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#050912] text-slate-100 selection:bg-emerald-500/25 selection:text-emerald-200">
      <TopNav />
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
