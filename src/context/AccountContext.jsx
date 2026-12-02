import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { readProfile, subscribeProfile, writeProfile } from "../lib/accountStore";

const AccountContext = createContext(null);

export function AccountProvider({ children }) {
  const [profile, setProfile] = useState(readProfile);

  useEffect(() => subscribeProfile(setProfile), []);

  const api = useMemo(
    () => ({
      profile,
      save(next) {
        return writeProfile(next);
      },
    }),
    [profile]
  );

  return <AccountContext.Provider value={api}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used within AccountProvider");
  return value;
}
