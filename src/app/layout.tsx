import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Chrome } from "@/components/ui";
export const metadata = {
  title: "Arabic Light Academy",
  description: "منصة تعليم العربية والقرآن والتجويد — دورات وحصص مباشرة وكتب وشهادات",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body>
        <StoreProvider>
          <Chrome>{children}</Chrome>
        </StoreProvider>
      </body>
    </html>
  );
}
