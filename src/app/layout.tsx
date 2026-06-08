import type { Metadata } from "next";
import { Archivo, Karla, Fira_Code } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const display = Archivo({
    subsets: ["latin"],
    variable: "--font-display",
    weight: ["500", "600", "700", "800"],
});

const body = Karla({
    subsets: ["latin"],
    variable: "--font-body",
    weight: ["300", "400", "500", "600"],
});

const mono = Fira_Code({
    subsets: ["latin"],
    variable: "--font-mono",
    weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
    title: "Answerly, Train an AI support agent on your docs",
    description:
        "Upload your docs, get a support chatbot that answers from them with citations, embeddable on any site with one script tag.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <body
                className={`${display.variable} ${body.variable} ${mono.variable} font-sans antialiased`}
            >
                {children}
                <Toaster
                    position="bottom-right"
                    toastOptions={{
                        style: {
                            background: "#16213A",
                            color: "#E8EDF7",
                            border: "1px solid #243044",
                            fontSize: "14px",
                        },
                    }}
                />
            </body>
        </html>
    );
}
