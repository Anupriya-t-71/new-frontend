import { defaultBranch, type RoleKey } from "@/features/onboarding/onboardingData";

export type OrgFormFieldName =
  | "orgName"
  | "branchName"
  | "hubCode"
  | "line1"
  | "city"
  | "state"
  | "postalCode"
  | "operatingHours";

export interface OrgFormFieldConfig {
  name: OrgFormFieldName;
  label: string;
  type: string;
  placeholder?: string;
  mandatory?: boolean;
  gridCol?: string;
  uppercase?: boolean;
}

export const organizationFormConfig = {
  primaryFields: [
    {
      name: "orgName",
      label: "Organization name",
      type: "text",
      placeholder: "e.g. Apex",
      mandatory: true,
      gridCol: "col-span-1",
    },
    {
      name: "branchName",
      label: "Primary branch name",
      type: "text",
      placeholder: "e.g. Kundrathur",
      mandatory: true,
      gridCol: "col-span-1",
    },
    {
      name: "hubCode",
      label: "Hub Code",
      type: "text",
      placeholder: "e.g. KUND-001",
      mandatory: true,
      gridCol: "col-span-1",
      uppercase: true,
    },
  ] as OrgFormFieldConfig[],

  addressFields: [
    {
      name: "city",
      label: "City",
      type: "text",
      placeholder: "Chennai",
      mandatory: true,
      gridCol: "col-span-1",
    },
    {
      name: "state",
      label: "State",
      type: "text",
      placeholder: "Tamil Nadu",
      mandatory: true,
      gridCol: "col-span-1",
    },
    {
      name: "postalCode",
      label: "Postal Code",
      type: "text",
      placeholder: "600069",
      mandatory: true,
      gridCol: "col-span-1",
    },
  ] as OrgFormFieldConfig[],
};

export type TeamMemberFormFieldName = "name" | "email" | "mobile" | "depot";

export interface TeamMemberFormFieldConfig {
  name: TeamMemberFormFieldName;
  label: string;
  type: "text" | "email" | "tel" | "select";
  mandatory?: boolean;
}

export const teamMemberFormConfig = {
  fields: [
    { name: "name", label: "Full name", type: "text", mandatory: true },
    { name: "email", label: "Work email", type: "email", mandatory: true },
    { name: "mobile", label: "Mobile", type: "tel" },
    { name: "depot", label: "Depot", type: "select", mandatory: true },
  ] as TeamMemberFormFieldConfig[],
  mobilePrefix: "+91",
  defaults: {
    name: "",
    email: "",
    mobile: "",
    depot: defaultBranch,
    role: "Dispatcher" as RoleKey,
    welcomeEmail: true,
    smsAlert: true,
  },
  errors: {
    nameRequired: "Full name is required.",
    emailRequired: "Work email is required.",
    emailInvalid: "Enter a valid email address.",
    emailDuplicate: "This email is already added.",
  },
  emailPattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
};

export const rosterImportConfig = {
  modalTitle: "Import Users via CSV / Excel",
  modalSubtitle: "Upload a roster of drivers, dispatchers, and fleet managers in bulk.",
  templateTitle: "Download standard RouteIQ roster template (.CSV)",
  columns: ["Name", "Email", "Phone", "Role", "Branch Code", "Vehicle Plate"],
  sampleRow: "Amit Patil,amit.patil@shreefreight.in,9876543210,Dispatcher,BOM-01,",
  templateFileName: "routeiq-roster-template.csv",
  maxSizeMb: 10,
  extensions: [".csv", ".xlsx"],
  defaultRole: "Dispatcher" as RoleKey,
  errorMessage: "Please upload a .csv or .xlsx file up to 10MB.",
  xlsxNotSupported: "XLSX parsing needs the SheetJS library. Right now only CSV import is supported.",
};
