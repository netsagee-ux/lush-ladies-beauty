import { Home } from "../components/Public";
import { photographs } from "../lib/photos";
export default function Page() {
  return <Home photos={photographs()} />;
}
