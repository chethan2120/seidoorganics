import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { brand } from "../data/site";
import { api } from "../lib/api";

const SettingsContext = createContext(brand);

function merge(settings) {
  return {
    ...brand,
    emails: settings.emails?.length ? settings.emails : brand.emails,
    phones: settings.phones?.length ? settings.phones : brand.phones,
    addressLines: settings.addressLines?.length ? settings.addressLines : brand.addressLines,
    mapsQuery: settings.mapsQuery || brand.mapsQuery,
    whatsapp: settings.whatsapp || brand.whatsapp,
    whatsappName: settings.whatsappName || brand.whatsappName,
    orderWhatsapp: settings.orderWhatsapp || "",
    deliveryCharge: Number(settings.deliveryCharge) || 0,
    taxPercent: Number(settings.taxPercent) || 0,
    showBestsellers: settings.showBestsellers !== false,
    showNewArrivals: settings.showNewArrivals !== false,
    showFeatured: settings.showFeatured !== false,
  };
}

export function SettingsProvider({ children }) {
  const { pathname } = useLocation();
  const [business, setBusiness] = useState(brand);

  useEffect(() => {
    let cancelled = false;
    api("/api/settings/public")
      .then((data) => {
        if (!cancelled && data.settings) setBusiness(merge(data.settings));
      })
      .catch(() => {
        /* the pages keep the supplied address until the desk responds */
      });
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  return <SettingsContext.Provider value={business}>{children}</SettingsContext.Provider>;
}

export function useBusiness() {
  return useContext(SettingsContext);
}
