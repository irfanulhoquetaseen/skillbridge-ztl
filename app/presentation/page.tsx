import type { Metadata } from "next";
import Deck from "./Deck";

export const metadata: Metadata = { title: "Presentation" };

export default function Page() {
  return <Deck />;
}
