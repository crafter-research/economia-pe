import { homeMetadata } from "../lib/metadata";
import { Edition } from "./edition";

export const metadata = homeMetadata();

export default function Home() {
  return <Edition />;
}
