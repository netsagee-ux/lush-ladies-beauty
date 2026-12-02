import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap section">
      <h1>Page not found</h1>
      <p>Find a treatment or return to the studio homepage.</p>
      <Link href="/" className="btn dark">
        Back to the studio
      </Link>
    </div>
  );
}
