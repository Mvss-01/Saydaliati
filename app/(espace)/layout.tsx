import "./legacy.css";

// Écrans app patient et pharmacien : on y arrive toujours par un chargement complet (<a href>),
// car leurs scripts déclarent des variables globales.
export default function EspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      {children}
    </>
  );
}
