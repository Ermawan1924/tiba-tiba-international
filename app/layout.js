import "./globals.css";
export const metadata = { title: "Tiba-Tiba International V.2 - Draft Pick" };
export default function Layout({ children }) {
  return (
    <html lang="id">
      <head>
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Outfit:wght@400;600&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
