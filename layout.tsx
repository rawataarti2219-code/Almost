import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
export const metadata = {
  title: "ALMOST | Unfinished journeys",
  description:
    "Record any goal, explore common barriers and track what you tried next.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
