
export type Access = "FULL" | "VIEW ONLY" | "NO ACCESS";


export interface RowProps {
  title: string;
  // desc: string;
  values: Access[];
}

// organization form types

export interface OrganizationFormValues {
  orgName: string;
  branchName: string;
  hubCode: string;
  line1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  timezone: string;
  operatingHours: string;
}

export interface OrganizationFormProps {
  handleTabChange: (
    tab: "Profile" | "Fleet" | "Territories" | "Integrations"|"Rbac"
  ) => void;
}
