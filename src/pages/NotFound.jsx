import { Link } from "react-router-dom";
import { Seo } from "../components/Seo";

export function NotFound() {
  return (
    <section className="plain-page">
      <Seo title="Page not found · Seido Organics" description="This page is not part of the Seido Organics website." />
      <div className="wrap prose">
        <p className="eyebrow">404</p>
        <h1>This page is not on the table.</h1>
        <p>The address does not match a page or a sample product.</p>
        <p>
          <Link className="btn" to="/">
            Back home
          </Link>
        </p>
      </div>
    </section>
  );
}
