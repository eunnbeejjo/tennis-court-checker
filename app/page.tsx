import WeeklyCourts from "@/components/WeeklyCourts";
import { getVenue } from "@/lib/venues";

export default function Home() {
  return <WeeklyCourts venue={getVenue("gwangju-yangbeol")} />;
}
