import "./globals.css";

export const metadata = {
  title: "Sharpvisions — Multi-School ERP",
  description: "One platform to run every school you manage. Admissions, attendance, exams, fees and AI insights.",
  metadataBase: new URL("https://sharpvisions.in"),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
