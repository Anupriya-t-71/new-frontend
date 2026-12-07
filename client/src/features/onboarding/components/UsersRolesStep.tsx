import { useState, useEffect, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Car, Check, CloudUpload, Contact, Download, FileText, FileUp, GitBranch, Info, Mail, Network, ShieldCheck, Smartphone, Truck, UserPlus, Users, X,
} from "lucide-react";
import { Input, Button, Select,Badge   } from "@routeiq/ui";
import { Card, CardContent, CardHeader, CardTitle } from "@routeiq/ui";
import { DataTable, type DataTableColumn } from "@routeiq/ui";

import {
  ROLES as ROLES_DATA,
  // initialTeam,
  roleAuthDefaults,
  type RoleIconKey,
  type RoleKey,
  type TeamMember,
  teamMemberFormConfig,
} from "@/features/onboarding/onboardingData";
import { useGetAllUsersQuery, ApiUser, useCreateUserMutation } from "@/features/onboarding/api/UserAndRoleApi";

const ICONS: Record<RoleIconKey, typeof Truck> = {
  shield: ShieldCheck,
  truck: Truck,
  branch: GitBranch,
  phone: Smartphone,
  car: Car,
};

const ROLES: {
  key: RoleKey;
  level: string;
  desc: string;
  perms: string[];
  Icon: typeof Truck;
}[] = ROLES_DATA.map((r) => ({
  key: r.key,
  level: r.level,
  desc: r.desc,
  perms: r.perms,
  Icon: ICONS[r.iconKey],
}));

const roleIcon = (r: RoleKey) => ROLES.find((x) => x.key === r)!.Icon;
const authDefaults = roleAuthDefaults;
const emptyMember = {
  ...teamMemberFormConfig.defaults,
  role: "" as RoleKey,
  ...authDefaults("" as RoleKey),
};

export interface UsersRolesStepProps {
  invitees?: { email: string; role: string; branch: string }[];
  setInvitees?: (invitees: { email: string; role: string; branch: string }[]) => void;
  onBack?: (...args: never[]) => void;
  onContinue?: (...args: never[]) => void;
  [key: string]: unknown;
}

export function UsersRolesStep({ setInvitees, onBack, onContinue }: UsersRolesStepProps) {
  const navigate = useNavigate();

  const [createUser] = useCreateUserMutation();
const { data } = useGetAllUsersQuery();
const [team, setTeam] = useState<TeamMember[]>([]);
 
useEffect(() => {
  if (data?.users) {
    const mapped = data.users.map(mapApiUser);
    setTeam(mapped);
    if (mapped.length) setSelectedId(mapped[0].id);
  }
}, [data]);
 
const fromApiRole = (r: string): RoleKey =>
  (ROLES.find((x) => toApiRole(x.key) === r)?.key ?? "Dispatcher") as RoleKey;
 
const mapApiUser = (u: ApiUser): TeamMember => {
  const mobile = String(u.mobile ?? "");
  return {
    id: u._id,
    name: u.fullName,
    subtitle: mobile ? (mobile.startsWith("+") ? mobile : `+91 ${mobile}`) : "Invitee",
    initials:
      u.fullName.split(" ").filter(Boolean).map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "+",
    avatarClass: "bg-blue-600",
    email: u.email,
    role: fromApiRole(u.role),
    branch: u.depot,
  };
};

  const [selectedId, setSelectedId] = useState<number | string>(2);
  const [smsInvite, setSmsInvite] = useState(true);
  const selectedRole = team.find((m) => m.id === selectedId)?.role;
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [sendInvitesOnImport, setSendInvitesOnImport] = useState(true);
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [newMember, setNewMember] = useState(emptyMember);
  const [memberErrors, setMemberErrors] = useState<{ name?: string; email?: string }>({});

  const closeAddMemberModal = () => {
    setIsAddMemberModalOpen(false);
    setNewMember(emptyMember);
    setMemberErrors({});
  };

  const toApiRole = (r: string) => r.trim().toUpperCase().replace(/\s+/g, "_")

  const handleSaveNewMember = async() => {
    const name = newMember.name.trim();
    const email = newMember.email.trim();
    const mobile = newMember.mobile.trim();
    const errors: { name?: string; email?: string } = {};

    if (!name) errors.name = "Full name is required.";
    if (!email) errors.email = "Work email is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Enter a valid email address.";
    else if (team.some((m) => m.email.toLowerCase() === email.toLowerCase()))
      errors.email = "This email is already added.";

    setMemberErrors(errors);
    if (Object.keys(errors).length > 0) {
      document.getElementById("add-member-body")?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    try {
    const res = await createUser({
      fullName: name,
      email,
      mobile,
      role: toApiRole(newMember.role),
    }).unwrap();

    const id = res.data?._id ?? Date.now();
    setTeam((prev) => [
      ...prev,
      { id, name, subtitle: mobile ? mobile.startsWith("+")  ? mobile : `+91 ${mobile}` : "New invitee",
        initials:
          name
            .split(" ")
            .filter(Boolean)
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "+",
 
        avatarClass: "bg-blue-600",
        email,
        role: newMember.role,
        branch: newMember.depot,
      },
    ]);
    setSelectedId(id);
    closeAddMemberModal();
  } catch (err) {
    const e = err as { data?: { message?: string } };
    setMemberErrors({ email: e.data?.message ?? "Failed to create user." });
  }
  };

  const closeImportModal = () => {
    setIsImportModalOpen(false);
    setImportFile(null);
    setIsDragOver(false);
  };

  const handleImportFile = (file?: File) => {
    if (!file) return;
    const ok = /\.(csv|xlsx)$/i.test(file.name) && file.size <= 10 * 1024 * 1024;
    if (!ok) {
      alert("Please upload a .csv or .xlsx file up to 10MB.");
      return;
    }
    setImportFile(file);
  };

  const handleDownloadRosterTemplate = () => {
    const csv =
      "Name,Email,Phone,Role,Branch Code,Vehicle Plate\n" +
      "Amit Patil,amit.patil@shreefreight.in,9876543210,Dispatcher,BOM-01,\n";
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "routeiq-roster-template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportRoster = async () => {
    if (!importFile) return;
    if (!importFile.name.toLowerCase().endsWith(".csv")) {
      alert("XLSX parsing needs the SheetJS library. Right now only CSV import is supported.");
      return;
    }
    const text = await importFile.text();
    const [header, ...rows] = text.split(/\r?\n/).filter(Boolean);
    if (!header) return;
    const cols = header.split(",").map((c) => c.trim().toLowerCase());
    const idx = (n: string) => cols.indexOf(n);

    const imported: TeamMember[] = rows.map((line, i) => {
      const c = line.split(",").map((x) => x.trim());
      const name = (idx("name") >= 0 ? c[idx("name")] : "") ?? "";
      const roleRaw = (idx("role") >= 0 ? c[idx("role")] : "") || "Dispatcher";
      const role = (ROLES.find((r) => r.key.toLowerCase() === roleRaw.toLowerCase())?.key ??
        "Dispatcher") as RoleKey;
      return {
        id: Date.now() + i,
        name,
        subtitle: "Imported",
        initials:
          name
            .split(" ")
            .filter(Boolean)
            .map((w) => w[0])
            .join("")
            .slice(0, 2)
            .toUpperCase() || "+",
        avatarClass: "bg-blue-600",
        email: (idx("email") >= 0 ? c[idx("email")] : "") ?? "",
        role,
        branch: "Bhiwandi Central Hub",
      };
    });

    setTeam((prev) => [...prev, ...imported]);
    setSmsInvite(sendInvitesOnImport);
    closeImportModal();
  };

  const updateMember = (id: number | string, patch: Partial<TeamMember>) =>
    setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const goBack = () => {
    if (onBack) onBack();
    else navigate("/auth/onboarding/fleet");
  };

  const handleFinish = () => {
    setInvitees?.(team.map((m) => ({ email: m.email, role: m.role, branch: m.branch })));
    if (onContinue) onContinue();
    else navigate("/auth/onboarding/integrations");
  };

  const teamCell = (m: TeamMember, node: ReactNode) => (
    <div
      onClick={() => setSelectedId(m.id)}
      className={`-mx-3 -my-3 flex min-h-[76px] cursor-pointer items-center px-3 py-3 ${
        m.id === selectedId ? "bg-blue-50" : "bg-white hover:bg-slate-50"
      }`}
    >
      {node}
    </div>
  );

  const teamColumns: DataTableColumn<TeamMember>[] = [
    {
      id: "name", headerClassName: "!bg-slate-100 !text-slate-600", cellClassName: "!text-slate-800",
      header: "Name",
      cell: (m) =>
        teamCell(
          m,
          <div className="flex min-w-0 items-center gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md text-sm font-bold text-white ${m.avatarClass}`}
            >
              {m.initials}
            </div>
            <div className="min-w-0">
              <Input
                size="sm"
                aria-label="Full name"
                value={m.name}
                placeholder="Full name"
                onChange={(e) =>
                  updateMember(m.id, {
                    name: e.target.value,
                    initials:
                      e.target.value
                        .split(" ")
                        .filter(Boolean)
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase() || "+",
                  })
                }
                className="!border-none !bg-transparent px-0 py-0 text-sm font-bold !text-slate-900"
              />
              <p className="text-xs font-semibold leading-tight text-blue-800">{m.subtitle}</p>
            </div>
          </div>
        ),
    },
    {
      id: "email", headerClassName: "!bg-slate-100 !text-slate-600", cellClassName: "!text-slate-800",
      header: "Work email",
      cell: (m) =>
        teamCell(
          m,
          <Input
            size="sm"
            type="email"
            aria-label="Work email"
            value={m.email}
            placeholder="Enter work email"
            onChange={(e) => updateMember(m.id, { email: e.target.value })}
            className="!border-none !bg-transparent px-0 text-sm !text-slate-800"
          />
        ),
    },
    {
      id: "role", headerClassName: "!bg-slate-100 !text-slate-600", cellClassName: "!text-slate-800",
      header: "Role",
      cell: (m) => {
        const RowIcon = roleIcon(m.role);
        return teamCell(
          m,
          m.owner ? (
            <div className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800">
              <ShieldCheck size={15} className="text-blue-700" />
              <span className="leading-tight">Org admin</span>
              <Badge className="!bg-blue-700 !text-white">OWNER</Badge>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-md bg-blue-50/70 pl-3">
              <RowIcon size={15} className="shrink-0 text-blue-700" />
              <Select
                value={m.role}
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  updateMember(m.id, { role: e.target.value as RoleKey });
                  setSelectedId(m.id);
                }}
                className="!border-none !bg-transparent text-sm font-semibold !text-slate-900"
              >
                {ROLES.filter((r) => r.key !== "Org admin" || m.role === "Org admin").map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.key}
                  </option>
                ))}
              </Select>
            </div>
          )
        );
      },
    },
    {
      id: "branch", headerClassName: "!bg-slate-100 !text-slate-600", cellClassName: "!text-slate-800",
      header: "Branch",
      cell: (m) => teamCell(m, <span className="text-sm leading-snug text-slate-800">{m.branch}</span>),
    },
  ];

  return (
    <>
      <Card className="!bg-white !text-slate-900 !border-slate-200 w-full overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-start justify-between gap-6 p-8 pb-4">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-bold text-slate-900">Add your team</h2>
              <Badge variant="info" className="!bg-blue-100 !text-blue-700">
                RBAC Engine v2
              </Badge>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Assign operational roles to team members who will manage dispatch, fleet tracking, and driver execution.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              icon={<FileUp className="text-blue-700" />}
              onClick={() => setIsImportModalOpen(true)}
              className="!bg-blue-50 !text-slate-900 hover:!bg-blue-100"
              label="Import users from CSV"
            />
            <Button
              variant="ghost"
              icon={<Download />}
              onClick={() => alert("Downloading template...")}
              className="!text-slate-800 hover:!bg-slate-100"
              label="Template"
            />
          </div>
        </div>

        <div className="mx-8 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-50 px-5 py-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-900">Active Team Members</span>
            <Badge variant="info" className="rounded-full !bg-blue-100 !text-blue-700">
              {team.length} configured
            </Badge>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <span className="flex items-center gap-2 font-semibold text-slate-800">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              All accounts ready for activation
            </span>
            <span className="font-semibold text-slate-800">Default Hub: Bhiwandi Central</span>
          </div>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 p-8 pt-5 xl:grid-cols-12">
          <div className="xl:col-span-8">
            <DataTable
              ariaLabel="Active team members"
              data={team}
              columns={teamColumns}
              getRowId={(m) => m.id}
              className="!border-slate-200 !bg-white !text-slate-800"
              pagination={{ initialPageSize: 50 }}
            />

            <Button
              variant="ghost"
              icon={<UserPlus />}
              onClick={() => setIsAddMemberModalOpen(true)}
              className="mt-4 w-full !bg-blue-50 py-4 text-sm font-bold !text-blue-700 hover:!bg-blue-100"
              label="+ Add another team member or driver"
            />

            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-lg bg-blue-50/60 px-5 py-4">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Mail size={20} className="shrink-0 text-blue-700" />
                <p className="text-sm leading-snug text-slate-700">
                  Automated invite emails with setup links will be dispatched immediately upon completion.
                </p>
              </div>
              <div className="flex shrink-0 items-center whitespace-nowrap text-sm font-semibold text-slate-800">
                <Input
                  type="checkbox"
                  checked={smsInvite}
                  onChange={(e) => setSmsInvite(e.target.checked)}
                  label="Send SMS invite to drivers"
                />
              </div>
            </div>
          </div>

          <div className="xl:col-span-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Role permissions</h3>
              <Badge variant="info" className="!bg-blue-100 !text-blue-700">
                BRD Sec 5.1
              </Badge>
            </div>
            <p className="mb-3 mt-1 text-sm text-slate-600">
              Access control matrices for logistics operations
            </p>

            <div className="space-y-3">
              {ROLES.map((r) => {
                const sel = r.key === selectedRole;
                return (
                  <Card
                    key={r.key}
                    className={`rounded-xl !border-none shadow-none !text-slate-900 ${
                      sel ? "!bg-blue-100/70" : "!bg-slate-50"
                    }`}
                  >
                    <CardHeader className="flex items-center justify-between p-4 pb-0">
                      <CardTitle className="flex items-center gap-2 text-sm font-bold text-slate-900">
                        <r.Icon size={16} className="text-blue-700" />
                        {r.key}
                      </CardTitle>
                      {sel ? (
                        <Badge className="!bg-blue-700 !text-white">SELECTED</Badge>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-700">{r.level}</span>
                      )}
                    </CardHeader>
                    <CardContent className="px-4 pb-4">
                      <p className="mt-2 text-sm leading-snug text-slate-700">{r.desc}</p>
                      {sel && (
                        <p className="mt-3 text-[11px] font-bold text-blue-700">{r.perms.join("  •  ")}</p>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <div className="mt-4 flex items-start gap-2 text-xs font-semibold text-slate-700">
              <Info size={15} className="mt-0.5 shrink-0" />
              Granular custom permissions can be refined later in Organization Settings.
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between px-8 py-5">
          <Button
            variant="ghost"
            icon={<ArrowLeft />}
            onClick={goBack}
            className="!text-slate-700 hover:!bg-slate-100"
            label="Back"
          />
          <div className="flex items-center gap-5">
            <span className="text-sm text-slate-600">Step 3 of 4</span>
            <Button
              variant="primary"
              size="lg"
              icon={<Check />}
              iconPosition="right"
              onClick={handleFinish}
              className="!border-none !bg-blue-600 !text-white hover:!bg-blue-700"
              label="Continue to roles"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-100 px-8 py-6 md:grid-cols-3">
          <div className="flex items-start gap-3">
            <ShieldCheck size={18} className="mt-0.5 text-slate-600" />
            <div>
              <p className="text-sm font-bold text-slate-900">SOC2 Type II Ready</p>
              <p className="text-xs text-slate-500">Role-level audit telemetry</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Smartphone size={18} className="mt-0.5 text-slate-600" />
            <div>
              <p className="text-sm font-bold text-slate-900">MDM Provisioning</p>
              <p className="text-xs text-slate-500">Zero-touch driver app links</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Network size={18} className="mt-0.5 text-blue-700" />
            <div>
              <p className="text-sm font-bold text-slate-900">2 Depots Attached</p>
              <p className="text-xs text-slate-500">Multi-hub auto partitioning</p>
            </div>
          </div>
        </div>
      </Card>

      {isImportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={closeImportModal}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <Contact size={20} className="text-blue-700" />
                  <h3 className="text-lg font-bold text-slate-900">Import Users via CSV / Excel</h3>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Upload a roster of drivers, dispatchers, and fleet managers in bulk.
                </p>
              </div>
              <button
                type="button"
                onClick={closeImportModal}
                aria-label="Close"
                className="cursor-pointer rounded-md p-1 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 px-6 py-5">
              <div className="flex items-center justify-between gap-4 rounded-lg bg-blue-50 px-4 py-3">
                <div className="flex items-start gap-3">
                  <FileText size={20} className="mt-0.5 shrink-0 text-blue-700" />
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Download standard RouteIQ roster template (.CSV)
                    </p>
                    <p className="text-sm text-slate-700">
                      Preset schema:{" "}
                      <span className="font-semibold text-blue-700">
                        Name, Email, Phone, Role, Branch Code, Vehicle Plate
                      </span>
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  icon={<Download />}
                  onClick={handleDownloadRosterTemplate}
                  className="!bg-white !text-slate-900 hover:!bg-slate-50"
                  label="Template"
                />
              </div>
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  handleImportFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  isDragOver ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <CloudUpload size={24} />
                </div>
                {importFile ? (
                  <p className="mt-4 text-sm font-semibold text-slate-900">{importFile.name}</p>
                ) : (
                  <p className="mt-4 text-sm font-semibold text-slate-900">
                    Drag and drop your .csv or .xlsx file here, or{" "}
                    <span className="text-blue-700">Browse files</span>
                  </p>
                )}
                <p className="mt-1 font-mono text-[11px] uppercase tracking-wide text-slate-500">
                  Max file size 10MB · UTF-8 encoded
                </p>
                <input
                  type="file"
                  accept=".csv,.xlsx"
                  className="hidden"
                  onChange={(e) => handleImportFile(e.target.files?.[0])}
                />
              </label>

              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 px-4 py-3">
                <input
                  type="checkbox"
                  checked={sendInvitesOnImport}
                  onChange={(e) => setSendInvitesOnImport(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />
                <span className="text-sm text-slate-800">
                  Send email and SMS onboarding invitations immediately upon roster import.{" "}
                  <span className="text-slate-600">
                    Recipients will receive single-use credentials with 48h activation validity.
                  </span>
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 pb-6">
              <Button
                variant="ghost"
                onClick={closeImportModal}
                className="!text-slate-700 hover:!bg-slate-100"
                label="Cancel"
              />
              <Button
                variant="primary"
                onClick={handleImportRoster}
                disabled={!importFile}
                className="!border-none !bg-blue-600 !text-white hover:!bg-blue-700"
                label="Import Roster"
              />
            </div>
          </div>
        </div>
      )}

      {isAddMemberModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          onClick={closeAddMemberModal}
        >
          <div
            className="flex max-h-[92vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between px-6 pb-3 pt-6">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Add Team Member</h3>
                <p className="mt-1 text-sm text-slate-600">
                  Provide operational credentials and system permissions.
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close"
                icon={<X />}
                onClick={closeAddMemberModal}
                className="!text-slate-600 hover:!bg-slate-100"
              />
            </div>

            <div id="add-member-body" className="flex-1 space-y-5 overflow-y-auto px-6 pb-4 pt-2">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  label={<span className="uppercase tracking-wide !text-slate-800">Full name</span>}
                  required
                  value={newMember.name}
                  placeholder="Vikram Sharma"
                  error={memberErrors.name}
                  onChange={(e) => {
                    setNewMember({ ...newMember, name: e.target.value });
                    if (memberErrors.name) setMemberErrors({ ...memberErrors, name: undefined });
                  }}
                  className="!border-slate-300 !bg-white !text-slate-900"
                />
                <Input
                  type="email"
                  label={<span className="uppercase tracking-wide !text-slate-800">Work email</span>}
                  required
                  value={newMember.email}
                  placeholder="vikram.s@shreefreight.in"
                  error={memberErrors.email}
                  onChange={(e) => {
                    setNewMember({ ...newMember, email: e.target.value });
                    if (memberErrors.email) setMemberErrors({ ...memberErrors, email: undefined });
                  }}
                  className="!border-slate-300 !bg-white !text-slate-900"
                />

                <div className="grid gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                    Mobile number (SMS &amp; ePOD)
                  </label>
                  <Input
                    type="tel"
                    inputMode="tel"
                    aria-label="Mobile number"
                    value={newMember.mobile}
                    placeholder="+91 98201 44820"
                    onChange={(e) =>
                      setNewMember({ ...newMember, mobile: e.target.value.replace(/[^\d\s+]/g, "") })
                    }
                    className="!border-slate-300 !bg-white !text-slate-900"
                  />
                </div>

                <div className="grid content-start gap-1.5">
                  <label className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                    Primary depot <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={newMember.depot}
                    onChange={(e) => setNewMember({ ...newMember, depot: e.target.value })}
                    className="w-full !border-slate-300 !bg-white !text-slate-900"
                  >
                    <option value="Bhiwandi Central Hub">Bhiwandi Central Hub (Primary)</option>
                    <option value="Navi Mumbai Logistics Yard">Navi Mumbai Logistics Yard</option>
                    <option value="JNPT Port Transit Depot">JNPT Port Transit Depot</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-800">
                  {teamMemberFormConfig.roleSection.title}
                </label>
                <Select
                  value={newMember.role}
                  onChange={(e) => {
                    const role = e.target.value as RoleKey;
                    setNewMember({ ...newMember, role, ...authDefaults(role) });
                  }}
                  className="w-full !border-slate-300 !bg-white !text-slate-900"
                >
                  <option value="" disabled>Select</option>
                  {teamMemberFormConfig.roleSection.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            {(memberErrors.name || memberErrors.email) && (
              <div
                role="alert"
                className="mx-6 mb-3 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700"
              >
                {memberErrors.name ?? memberErrors.email}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wide text-slate-500">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                Security protocol v2.4
              </span>
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  onClick={closeAddMemberModal}
                  className="!text-slate-700 hover:!bg-slate-100"
                  label="Cancel"
                />
                <Button
                  variant="primary"
                  icon={<Users />}
                  onClick={handleSaveNewMember}
                  className="!border-none !bg-blue-600 !text-white hover:!bg-blue-700"
                  label="Save & Add Member"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default UsersRolesStep;

