import { TopNav } from "@/components/navigation/top-nav";
import { Footer } from "@/components/navigation/footer";

export default function CommunityLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#070b12] text-slate-100 selection:bg-emerald-500/30 selection:text-emerald-300">
      <TopNav />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
