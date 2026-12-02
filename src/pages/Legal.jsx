import { Seo } from "../components/Seo";

const docs = {
  privacy: {
    title: "Privacy Policy",
    lede: "Draft policy. Confirm this with counsel before the shop takes real orders.",
    sections: [
      ["What this draft covers", "This page describes how a future Seido Organics shop should treat names, phone numbers, email addresses and delivery details. It is a draft. It is not a finished legal notice."],
      ["What the website stores today", "The shop runs in the browser. A cart, a newsletter address, a contact draft and a checkout request are saved in local storage on the device. They are not sent to a Seido server, because no server has been connected."],
      ["What a future shop should say", "When an order system exists, the policy should name the business, the purpose of each piece of data, how long it is kept, who can see it, and how a person can ask for a correction. Add that language here. Do not leave this draft in place once real orders begin."],
    ],
  },
  terms: {
    title: "Terms and Conditions",
    lede: "Draft terms. They do not create a contract to sell the sample listings.",
    sections: [
      ["Sample catalogue", "Products, prices and pack sizes on this website are samples for review. They are not an offer to sell at those prices."],
      ["Orders", "A checkout request saved in the browser is not an accepted order. No contract is formed until Seido Organics confirms an order through a system that can actually take payment and arrange delivery."],
      ["Use of the site", "The text and the logo belong to their owners. Do not copy the Seido Organics wordmark. Photography credits are listed separately and should be respected."],
    ],
  },
  shipping: {
    title: "Shipping and Returns",
    lede: "Draft. Delivery times, rates and return windows are not confirmed.",
    sections: [
      ["Shipping", "Seido Organics has not published shipping rates or delivery areas. Nothing on this page should be read as a promise of a date or a charge. Add the real policy when logistics are confirmed."],
      ["Returns", "A return window, the condition of opened food, and who pays for the return are still to be decided. Food rules may limit returns. State the real rule here before the first sale."],
      ["Contact", "Until that policy exists, questions go to the phone numbers and email addresses in the footer."],
    ],
  },
};

export function Legal({ page }) {
  const doc = docs[page];
  return (
    <section className="plain-page">
      <Seo title={`${doc.title} · Seido Organics`} description={doc.lede} />
      <div className="wrap prose">
        <p className="eyebrow">Draft</p>
        <h1>{doc.title}</h1>
        <p className="intro-lead">{doc.lede}</p>
        {doc.sections.map(([heading, text]) => (
          <div key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
