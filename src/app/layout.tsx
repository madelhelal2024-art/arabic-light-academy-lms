import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { Header, Footer } from "@/components/ui";
export const metadata={title:"أكاديمية أرابيك لايت | Arabic Light Academy",description:"منصة تعليم العربية والقرآن والتجويد — دورات وحصص مباشرة وكتب وشهادات"};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="ar" dir="rtl"><body><StoreProvider><Header/><main>{children}</main><Footer/></StoreProvider></body></html>;
}
