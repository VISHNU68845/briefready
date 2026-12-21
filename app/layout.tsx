import "./globals.css";
export const metadata = { title: "BriefReady", description: "Turn a vague project request into a clear draft brief." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
