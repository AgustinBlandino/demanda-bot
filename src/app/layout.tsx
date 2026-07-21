import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Generador de demandas — reajuste de haberes",
  description: "MVP para abogados previsionalistas: formulario -> Word listo para presentar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen py-10">{children}</body>
    </html>
  );
}
