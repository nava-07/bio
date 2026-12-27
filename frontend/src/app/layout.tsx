import "./globals.css";
import "./cosmos.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { site } from "@/lib/portfolio";
import { load } from "@/lib/load";
export const metadata = {
  metadataBase: new URL(site),
  title: "Navaneeth P | Developer portfolio",
  icons: { icon: "/np.svg" },
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await load();
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme={profile.theme}
          enableSystem={false}
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
