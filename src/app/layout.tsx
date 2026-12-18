import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
variable: "--font-geist-sans",
subsets: ["latin"],
});

const geistMono = Geist_Mono({
variable: "--font-geist-mono",
subsets: ["latin"],
});

export const metadata: Metadata = {
metadataBase: new URL("https://konrad-dev.de"),
title: "Konrad Koprek | Developer Portfolio",
description: "Software Developer aus Deutschland. Backend Development, C#, .NET, SAP ABAP und Full-Stack-Projekte.",

openGraph: {
title: "Konrad Koprek – Developer Portfolio",
description: "Software Developer | Backend & Full-Stack",
url: "https://konrad-dev.de",
siteName: "Konrad Koprek",
images: [
{
url: "/images/og-image.png",
width: 1648,
height: 900,
alt: "Konrad Koprek – Developer Portfolio",
},
],
locale: "de_DE",
type: "website",
},

twitter: {
card: "summary_large_image",
title: "Konrad Koprek – Developer Portfolio",
description: "Software Developer | Backend & Full-Stack",
images: ["/images/og-image.png"],
},
};

export default function RootLayout({ children }: LayoutProps<"/">) {
return (
<html
lang="de"
className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
>
<body className="min-h-full flex flex-col">{children}</body>
</html>
);
}