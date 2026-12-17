import { SalaryProvider } from "@/components/SalaryDraft";
import Layout from "@/components/SiteLayout";
export { metadata } from "@/components/SiteLayout";
export default function IndiaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Layout india>
      <SalaryProvider>{children}</SalaryProvider>
    </Layout>
  );
}
