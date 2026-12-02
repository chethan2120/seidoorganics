import { Link, useParams } from "react-router-dom";
import { getArticle } from "../data/journal";
import { Mast } from "../components/Mast";
import { Seo } from "../components/Seo";
import { NotFound } from "./NotFound";

export function Article() {
  const { slug } = useParams();
  const article = getArticle(slug);
  if (!article) return <NotFound />;

  return (
    <>
      <Seo title={`${article.title} · Seido Organics`} description={article.standfirst} />
      <article className="article has-mast">
        <Mast wide eyebrow={article.kicker} title={article.title} lede={article.standfirst} image={article.image} alt={article.alt} />
        <div className="wrap prose">
          {article.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <p>
            <Link className="text-link" to="/journal">
              Back to the journal
            </Link>
          </p>
        </div>
      </article>
    </>
  );
}
