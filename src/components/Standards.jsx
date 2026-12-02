import { standards } from "../data/site";
import { Reveal } from "./Reveal";

export function Standards() {
  return (
    <section className="standards" id="standards">
      <div className="wrap">
        <Reveal>
          <p className="eyebrow">Standards</p>
          <h2>The paperwork, kept honest.</h2>
        </Reveal>
        <Reveal delay={80}>
          <p className="standards-lead">
            Seido Organics intends to sell food that meets the safety and organic standards that apply in India.
            Nothing below is a granted certification. Each line stays pending until a real licence number or
            certificate is supplied, and the reference can then be added without changing the layout.
          </p>
        </Reveal>
        <div className="standards-table" role="table" aria-label="Certification status">
          <div className="standards-row standards-head" role="row">
            <span role="columnheader">Mark</span>
            <span role="columnheader">What it covers</span>
            <span role="columnheader">Status</span>
          </div>
          {standards.map((item) => (
            <div className="standards-row" role="row" key={item.id}>
              <span role="cell">
                <strong>{item.name}</strong>
              </span>
              <span role="cell">{item.covers}</span>
              <span role="cell">
                <em className="pending">{item.status}</em>
                <small>{item.reference ? item.reference : "Reference not yet supplied."}</small>
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
