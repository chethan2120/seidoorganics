import { useEffect, useState } from "react";
import { useBusiness } from "../context/SettingsContext";
import { useCart } from "../context/CartContext";
import { IconWhatsApp } from "./icons";

export function WhatsAppButton() {
  const business = useBusiness();
  const { drawerOpen } = useCart();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (drawerOpen) {
      setHidden(true);
      return;
    }
    const timer = window.setTimeout(() => setHidden(false), 640);
    return () => window.clearTimeout(timer);
  }, [drawerOpen]);

  if (hidden) return null;

  const href = `https://wa.me/${business.whatsapp}`;
  return (
    <a
      className="whatsapp"
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`WhatsApp ${business.whatsappName}`}
    >
      <IconWhatsApp />
    </a>
  );
}
