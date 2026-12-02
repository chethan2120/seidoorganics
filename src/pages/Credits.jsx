import { credits } from "../data/credits";
import { Seo } from "../components/Seo";

export function Credits() {
  return (
    <section className="plain-page">
      <Seo title="Image credits · Seido Organics" description="Photograph credits for the Seido Organics website." />
      <div className="wrap prose">
        <p className="eyebrow">Colophon</p>
        <h1>Image credits</h1>
        <p>Photographs are used under the licences below. The Seido Organics wordmark is the supplied Concept 5 logo and is not part of these credits.</p>
        <ul className="credit-list">
          {credits.map((item) => (
            <li key={item.page + item.file}>
              <strong>{item.file}</strong>
              <span>
                {item.artist}. {item.license}. {item.note}{" "}
                <a href={item.page}>Source</a>
                {" · "}
                <a href={item.licenseUrl}>Licence</a>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
