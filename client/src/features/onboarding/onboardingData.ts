export type OnboardingStepKey = "Profile" | "Fleet" | "Territories"|"Rbac";
export interface OnboardingVehicle { id: number; regPlate: string; model: string; bodyType: string; telematics: string }
export interface OnboardingInvitee { email: string; role: string; branch: string }
export const onboardingSteps = [
  { key: "Profile", route: "/auth/onboarding", title: "Organization & branches", description: "Company profile, primary depot & hours", completedDescription: "Shree Freight Logistics Pvt Ltd", progress: 35 },
  { key: "Fleet", route: "/auth/onboarding/fleet", title: "Fleet & vehicles", description: "Vehicle types, registration & load", completedDescription: "Vehicles configured", progress: 65 },
  { key: "Territories", route: "/auth/onboarding/territories", title: "Users & roles", description: "Dispatchers, fleet admins & driver assignments", completedDescription: "Team access configured", progress: 85 },
   { key: "Rbac", route: "/auth/onboarding/rbac", title: "Roles & Permission", description: "Dispatchers", completedDescription: "Team access configured", progress: 95 },

] as const;
export const fleetTiers = ["20-35 Vehicles", "36-50 Vehicles", "Custom Fleet"];
export const inviteeRoles = ["Lead Dispatcher", "Fleet Operations Specialist", "Route Controller", "Driver"];
export const initialVehicles: OnboardingVehicle[] = [
  { id: 1, regPlate: "MH-04-GP-3819", model: "14ft Eicher Pro (3.5 Ton)", bodyType: "Dry Van", telematics: "((•)) ACTIVE GPS" },
  { id: 2, regPlate: "MH-04-KD-9021", model: "20ft Tata LPT (7.5 Ton)", bodyType: "Refrigerated", telematics: "((•)) ACTIVE GPS" },
  { id: 3, regPlate: "MH-04-AZ-4412", model: "Mahindra Bolero Maxi (1.2 Ton)", bodyType: "Open Body", telematics: "III OBD-II" },
  { id: 4, regPlate: "MH-04-GT-2381", model: "Tata Ace Gold (1.2 Ton)", bodyType: "Dry Van", telematics: "((•)) ACTIVE GPS" },
  { id: 5, regPlate: "MH-12-RN-9921", model: "Tata 407 SFC (2.0 Ton)", bodyType: "Dry Van", telematics: "((•)) ACTIVE GPS" },
  { id: 6, regPlate: "MH-43-BP-5510", model: "Ashok Leyland Partner (4.0 Ton)", bodyType: "Dry Van", telematics: "((•)) ACTIVE GPS" },
];
export const initialInvitees: OnboardingInvitee[] = [
  { email: "[rajesh.kumar@shreefreight.in](mailto:rajesh.kumar@shreefreight.in)", role: "Lead Dispatcher", branch: "Bhiwandi Central Hub" },
  { email: "[priya.kulkarni@shreefreight.in](mailto:priya.kulkarni@shreefreight.in)", role: "Lead Dispatcher", branch: "Bhiwandi Central Hub" },
  { email: "[amit.patil@shreefreight.in](mailto:amit.patil@shreefreight.in)", role: "Lead Dispatcher", branch: "Bhiwandi Central Hub" },
  { email: "[sunilkadam@shreefreight.in](mailto:sunilkadam@shreefreight.in)", role: "Lead Dispatcher", branch: "Bhiwandi Central Hub" },
];
export const rolePermissionCards = [
  { title: "Live Route Board", description: "Real-time GPS tracking across routes and delivery corridors." },
  { title: "Telematics", description: "Engine diagnostics, idle monitoring, and driver alerts." },
  { title: "Driver Dispatch", description: "Automated WhatsApp and SMS delivery manifest feeds." },
];

export type RoleKey = "Org admin" | "Fleet manager" | "Dispatcher" | "Driver";
export type RoleIconKey = "shield" | "truck" | "branch" | "phone" | "car";
export interface TeamMember {
  id: number | string;
  name: string;
  subtitle: string;
  initials: string;
  avatarClass: string;
  email: string;
  role: RoleKey;
  branch: string;
  owner?: boolean;
}
export const depotOptions = [
  { value: "Bhiwandi Central Hub", label: "Bhiwandi Central Hub (Primary)" },
  { value: "Navi Mumbai Logistics Yard", label: "Navi Mumbai Logistics Yard" },
  { value: "JNPT Port Transit Depot", label: "JNPT Port Transit Depot" },
];
export const branches = depotOptions.map((d) => d.value);
export const defaultBranch = branches[0];
export interface RoleConfig {
  key: RoleKey;
  level: string;
  desc: string;
  perms: string[];
  iconKey: RoleIconKey;
  modalTitle: string;
  modalLevel: string;
  modalDesc: string;
  modalIconKey: RoleIconKey;
}

export const ROLES: RoleConfig[] = [
  {
    key: "Org admin",
    level: "LEVEL 1",
    desc: "Full platform control, billing, branch setup, and enterprise audit access.",
    perms: ["Billing: YES", "Branch setup: YES"],
    iconKey: "shield",
    modalTitle: "Org Admin",
    modalLevel: "LVL 1",
    modalDesc: "Full account, team, and billing clearinghouse authority.",
    modalIconKey: "shield",
  },
  {
    key: "Fleet manager",
    level: "",
    desc: "Configures vehicle telemetry, maintenance logs, and asset allocation across depots.",
    perms: ["Telemetry write: YES", "Asset assign: YES"],
    iconKey: "truck",
    modalTitle: "Fleet Manager",
    modalLevel: "LVL 2",
    modalDesc: "Telematics, maintenance logs, and vehicle depot allocations.",
    modalIconKey: "truck",
  },
  {
    key: "Dispatcher",
    level: "LEVEL 2",
    desc: "Creates and manages daily delivery runs, live route re-optimization, and exception resolution.",
    perms: ["Route edit: YES", "Asset assign: NO"],
    iconKey: "branch",
    modalTitle: "Dispatcher",
    modalLevel: "LVL 2",
    modalDesc: "Daily multi-drop route assignments and live exception desk.",
    modalIconKey: "branch",
  },
  {
    key: "Driver",
    level: "LEVEL 3",
    desc: "Accesses mobile driver portal, view assigned manifests, digital ePOD, and turn-by-turn routes.",
    perms: ["ePOD: YES", "Route edit: NO"],
    iconKey: "phone",
    modalTitle: "Driver",
    modalLevel: "LVL 3",
    modalDesc: "Driver companion mobile app, electronic POD, and customer calls.",
    modalIconKey: "car",
  },
];

export const roleAuthDefaults = (role: RoleKey) => ({
  liveReroute: role === "Org admin" || role === "Dispatcher",
  whatsapp: role !== "Driver",
});

export const initialTeam: TeamMember[] = [
  {
    id: 1,
    name: "Rajesh Kumar",
    subtitle: "Primary Contact",
    initials: "RK",
    avatarClass: "bg-slate-900",
    email: "rajesh.kumar@shreefreight.in",
    role: "Org admin",
    branch: "Bhiwandi Central Hub",
    owner: true,
  },
  {
    id: 2,
    name: "Priya Kulkarni",
    subtitle: "Active Inspector Target",
    initials: "PK",
    avatarClass: "bg-blue-600",
    email: "priya.kulkarni@shreefreight.in",
    role: "Fleet manager",
    branch: "Bhiwandi Central Hub",
  },
  {
    id: 3,
    name: "Amit Patil",
    subtitle: "Shift Lead (A)",
    initials: "AP",
    avatarClass: "bg-slate-900",
    email: "amit.patil@shreefreight.in",
    role: "Dispatcher",
    branch: "Bhiwandi Central Hub",
  },
  {
    id: 4,
    name: "Sunil Kadam",
    subtitle: "Vehicle: MH-04-AZ-2910",
    initials: "SK",
    avatarClass: "bg-blue-800",
    email: "sunil.kadam@shreefreight.in",
    role: "Driver",
    branch: "Bhiwandi Central Hub",
  },
];

export const usersRolesPageConfig = {
  title: "Add your team",
  badge: "RBAC Engine v2",
  subtitle:
    "Assign operational roles to team members who will manage dispatch, fleet tracking, and driver execution.",
  importButton: "Import users from CSV",
  templateButton: "Template",
  addMemberButton: "+ Add another team member or driver",
  activeTeamTitle: "Active Team Members",
  readyText: "All accounts ready for activation",
  defaultHubText: "Default Hub: Bhiwandi Central",
  inviteNote: "Automated invite emails with setup links will be dispatched immediately upon completion.",
  smsInviteLabel: "Send SMS invite to drivers",
  permissionsTitle: "Role permissions",
  permissionsBadge: "BRD Sec 5.1",
  permissionsSubtitle: "Access control matrices for logistics operations",
  permissionsFootnote: "Granular custom permissions can be refined later in Organization Settings.",
  stepLabel: "Step 3 of 3 completed",
  backRoute: "/auth/onboarding/fleet",
  nextRoute: "/auth/onboarding/integrations",
  defaultSelectedId: 2,
};

export const trustBadges = [
  { iconKey: "shield", title: "SOC2 Type II Ready", subtitle: "Role-level audit telemetry" },
  { iconKey: "phone", title: "MDM Provisioning", subtitle: "Zero-touch driver app links" },
  { iconKey: "network", title: "2 Depots Attached", subtitle: "Multi-hub auto partitioning" },
] as const;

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
  placeholder?: string;
  mandatory?: boolean;
  hint?: string;
}

export const teamMemberFormConfig = {
  title: "Add Team Member",
  subtitle: "Provide operational credentials and system permissions.",

  fields: [
    { name: "name", label: "Full name", type: "text", placeholder: "Vikram Sharma", mandatory: true },
    { name: "email", label: "Work email", type: "email", placeholder: "vikram.s@shreefreight.in", mandatory: true },
    { name: "mobile", label: "Mobile number (SMS & ePOD)", type: "tel", placeholder: "+91 98201 44820" },
    { name: "depot", label: "Primary depot", type: "select", mandatory: true },
  ] as TeamMemberFormFieldConfig[],

  mobilePrefix: "+91",

  roleSection: {
    title: "Operational role selection",
    options: [
      { value: "Dispatcher", label: "Dispatcher (Route runs & exception resolution)" },
      { value: "Fleet manager", label: "Fleet Manager (Telemetry & asset allocation)" },
      { value: "Driver", label: "Driver (Mobile ePOD & in-cab navigation)" },
      { value: "Org admin", label: "Org Admin (Full platform governance)" },
    ] as { value: RoleKey; label: string }[],
  },

  authSection: {
    title: "Operational dispatch authorizations",
    badge: "Custom Profile",
    toggles: [
      {
        name: "liveReroute",
        title: "Live route re-optimization override",
        description: "Allows rerouting vehicles around peak Mumbai gridlocks in-flight.",
      },
      {
        name: "whatsapp",
        title: "Customer telematics & WhatsApp dispatch",
        description: "Transmits live ETA tracking coordinates to retail receivers.",
      },
    ] as const,
  },

  credentialSection: {
    title: "Credential handshake",
    options: [
      { name: "welcomeEmail", label: "Send welcome email with temporary activation password" },
      { name: "smsAlert", label: "Send SMS text alert with RouteIQ companion driver APK download link" },
    ] as const,
  },

  footerNote: "Security protocol v2.4",
  cancelLabel: "Cancel",
  submitLabel: "Save & Add Member",
  defaults: {
    name: "",
    email: "",
    mobile: "",
    depot: defaultBranch,
    role: "" as RoleKey,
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

  dropText: "Drag and drop your .csv or .xlsx file here, or",
  browseText: "Browse files",
  dropHint: "Max file size 10MB · UTF-8 encoded",
  maxSizeMb: 10,
  extensions: [".csv", ".xlsx"],

  inviteText: "Send email and SMS onboarding invitations immediately upon roster import.",
  inviteSubText: "Recipients will receive single-use credentials with 48h activation validity.",

  cancelLabel: "Cancel",
  importLabel: "Import Roster",

  defaultRole: "Dispatcher" as RoleKey,
  errorMessage: "Please upload a .csv or .xlsx file up to 10MB.",
  xlsxNotSupported: "XLSX parsing needs the SheetJS library. Right now only CSV import is supported.",
};
