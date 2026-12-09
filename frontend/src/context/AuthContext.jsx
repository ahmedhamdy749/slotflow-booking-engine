import { createContext, useContext, useEffect, useState } from "react";
import { authApi, orgApi } from "../api/authOrg";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [userIdentifier, setUserIdentifier] = useState(
    () => localStorage.getItem("slotflow_user_id") || ""
  );
  const [organizations, setOrganizations] = useState([]);
  const [activeOrgSlug, setActiveOrgSlug] = useState(
    () => localStorage.getItem("slotflow_active_org_slug") || ""
  );
  const [loading, setLoading] = useState(true);

  const loadOrganizations = async () => {
    const token = localStorage.getItem("slotflow_token");
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const orgsRes = await orgApi.listOrganizations();
      const orgList = Array.isArray(orgsRes.data)
        ? orgsRes.data
        : orgsRes.data.results || [];
      setOrganizations(orgList);

      const savedSlug = localStorage.getItem("slotflow_active_org_slug");
      const validSaved = orgList.find((o) => o.slug === savedSlug);
      const chosenSlug = validSaved ? validSaved.slug : orgList[0]?.slug || "";

      setActiveOrgSlug(chosenSlug);
      if (chosenSlug) {
        localStorage.setItem("slotflow_active_org_slug", chosenSlug);
      } else {
        localStorage.removeItem("slotflow_active_org_slug");
      }
    } catch {
      localStorage.removeItem("slotflow_token");
      localStorage.removeItem("slotflow_active_org_slug");
      setOrganizations([]);
      setActiveOrgSlug("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

const login = async ({ identifier, password }) => {
  const res = await authApi.login({
    username: identifier,
    password,
  });

  const accessToken = res.data?.access || res.data?.token;
  if (accessToken) {
    localStorage.setItem("slotflow_token", accessToken);
  }
  if (res.data?.refresh) {
    localStorage.setItem("slotflow_refresh_token", res.data.refresh);
  }

  localStorage.setItem("slotflow_user_id", identifier);
  setUserIdentifier(identifier);

  await loadOrganizations();
  return res.data;
};

  const logout = () => {
    localStorage.removeItem("slotflow_token");
    localStorage.removeItem("slotflow_refresh_token");
    localStorage.removeItem("slotflow_active_org_slug");
    localStorage.removeItem("slotflow_user_id");
    setUserIdentifier("");
    setOrganizations([]);
    setActiveOrgSlug("");
  };

  const selectOrganization = (orgSlug) => {
    setActiveOrgSlug(orgSlug);
    if (orgSlug) {
      localStorage.setItem("slotflow_active_org_slug", orgSlug);
    } else {
      localStorage.removeItem("slotflow_active_org_slug");
    }
  };

  const activeOrganization =
    organizations.find((o) => o.slug === activeOrgSlug) || null;

  const isAuthenticated = Boolean(localStorage.getItem("slotflow_token"));

  return (
    <AuthContext.Provider
      value={{
        userIdentifier,
        isAuthenticated,
        organizations,
        activeOrgSlug,
        activeOrganization,
        loading,
        login,
        logout,
        selectOrganization,
        refreshOrganizations: loadOrganizations,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}