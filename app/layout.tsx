import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/manrope";
import "leaflet/dist/leaflet.css";
import "./style.css";
import "./groups.css";
import "./admin-panel.css";
export const metadata = {
  title: "Trilho • São Paulo",
  description:
    "Marque suas estações, avalie linhas e explore São Paulo sobre trilhos.",
  manifest: "/manifest.json",
  icons: { icon: "/192.png", apple: "/192.png" },
};
export const viewport = { themeColor: "#11151a" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("trilho-theme")==="light"){document.documentElement.dataset.theme="light";document.querySelector('meta[name="theme-color"]')?.setAttribute("content","#ffffff")}}catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
