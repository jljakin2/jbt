import type { Metadata } from "next";
import Diagram from "@/components/diagrams/diagram";
import { DIAGRAMS } from "@/components/diagrams/catalog";

// Every diagram in one place, to look over and to export from. Not linked anywhere.
export const metadata: Metadata = {
  title: "Diagrams",
  alternates: { canonical: "/diagrams" },
  robots: { index: false },
};

export default function DiagramsPage() {
  return (
    <div className="mx-auto w-full max-w-2xl grow pt-12 pb-16 md:px-6 md:pt-16 md:pb-20">
      <h1 className="h1">Diagrams</h1>
      {DIAGRAMS.map(({ id }) => (
        <Diagram key={id} id={id} />
      ))}
    </div>
  );
}
