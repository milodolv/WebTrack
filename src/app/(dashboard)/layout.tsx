import { DashboardNav } from "@/components/DashboardNav";
import { SitesProvider } from "@/components/SitesProvider";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SitesProvider>
      <div className="min-h-screen bg-trace-bg">
        <DashboardNav />
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
      </div>
    </SitesProvider>
  );
}
