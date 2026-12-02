import { useState } from "react";
import { orderWhatsappNumber, whatsappHref } from "../lib/whatsappOrder";

export function WhatsAppSend({ message, label = "Open WhatsApp with this request", number }) {
  const [opened, setOpened] = useState(false);
  const ready = orderWhatsappNumber(number).length > 0;
  const href = whatsappHref(message, number);

  function open() {
    setOpened(true);
    if (href) window.open(href, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="wa-order">
      <button className="btn" type="button" onClick={open}>
        {label}
      </button>
      {opened && ready ? (
        <p className="form-ok" role="status">
          WhatsApp should open with the message filled in. You still need to press send. Opening the chat does not confirm the order, and nothing here has been charged.
        </p>
      ) : null}
      {opened && !ready ? (
        <p className="form-error" role="status">
          The WhatsApp number that should receive orders has not been confirmed, so this site will not open a chat. The request is written below for when that number is set. Nothing has been sent.
        </p>
      ) : null}
      {opened ? <pre className="order-preview">{message}</pre> : null}
    </div>
  );
}
