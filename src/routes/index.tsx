import { createFileRoute } from "@tanstack/react-router";
import WinterApp from "@/components/winter/WinterApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Winter AI ❄️ — Coordinating Streams. Orchestrating Intelligence." },
      {
        name: "description",
        content:
          "Multilingual reasoning assistant (EN · FR · RW) powered by a 7-paradigm pipeline: Python, Prolog, Mercury, OCaml, LISP, C++, Schema.",
      },
      { property: "og:title", content: "Winter AI ❄️" },
      { property: "og:description", content: "Coordinating Streams. Orchestrating Intelligence." },
    ],
  }),
  component: WinterApp,
});
