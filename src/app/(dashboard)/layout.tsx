import { DashboardNav } from "@/components/DashboardNav";
import { SitesProvider } from "@/components/SitesProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SitesProvider>
      <div className="mesh-bg min-h-screen">
        <DashboardNav />
        <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-6">{children}</main>
      </div>
    </SitesProvider>
  );
}
