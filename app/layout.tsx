import { siteUrl } from "@/data/profile";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter/index.css";
import "./globals.css";
import "./showcase.css";
import "./tour.css";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Dev Kansakar — Projects & Videos",
  description:
    "Developer and video creator from Nepal. Explore my tools, AI experiments, automation projects and gaming videos.",
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#0d0d0d" };

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){
          var theme;
          try{
            theme=localStorage.getItem("dk-theme");
            if(localStorage.getItem("dk-motion")==="off")document.documentElement.dataset.motion="off";
          }catch(e){}
          document.documentElement.dataset.theme=theme==="dark"||theme==="light"?theme:"dark";
        })()`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
