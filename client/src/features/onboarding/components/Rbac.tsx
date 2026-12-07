import { useNavigate } from "react-router-dom";

import { Button } from "@routeiq/ui";
import { FaArrowDown, FaArrowLeft, FaArrowRight, FaChevronDown } from "react-icons/fa";
import { RiErrorWarningLine } from "react-icons/ri";
import { useState } from "react";
import type { Access, RowProps } from "@/features/onboarding/types/onboarding.types";
import { useGetMenuResponseQuery, useGetRoleResponseQuery, useUpdateResponseMutation } from "@/features/onboarding/api/RbacApi";


const options: Access[] = ["FULL", "VIEW ONLY", "NO ACCESS"];

const colors: Record<Access, string> = {
    "FULL": "bg-blue-100 text-blue-700",
    "VIEW ONLY": "bg-slate-100 text-slate-700",
    "NO ACCESS": "bg-slate-50 text-slate-400",
};

const Action :Record<Access,string[]>={
    "FULL":["UPDATE", "VIEW", "CREATE","DELETE"],
    "VIEW ONLY":["VIEW"],
    "NO ACCESS":[]
}


const AccessSelect = ({ defaultValue ,onChange}: {
    defaultValue: Access,onChange:(value:Access) =>void }) => {
    const [value, setValue] = useState<Access>(defaultValue);

    return (
        <div className="relative block w-full min-w-0">
            <select
                value={value}
                onChange={(e) => {
                    const value =e.target.value as Access
                    setValue(value)
                    onChange(value)
                }}
                className={`w-full min-w-0 appearance-none cursor-pointer text-xs font-semibold pl-1 pr-5 lg:pr-3  py-1.5 rounded outline-none
            focus:ring-2 focus:ring-blue-400 ${colors[value]}`}
            >
                {options.map((item, index) => (
                    <option key={index} value={item}>
                        {item}
                    </option>
                ))}
            </select>
            <FaChevronDown
                className=" absolute right-0.5 md:right-3 lg:right-0.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5" />
        </div>
    );
};


const GRID = "grid grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))] items-center gap-2 md:gap-4"
const Row = ({ title, values,onChange  }: RowProps &{onChange:(col:number,v:Access)=>void}) => (
    <div className={`${GRID} px-4 py-5 border-b border-slate-100`}>
        <div>
            <div className="font-bold text-sm">{title}</div>
            {/* <div className="text-sm text-slate-500 mt-1">{desc}</div> */}
        </div>
        {values.map((item, index) => (
            <div key={index}>
                <AccessSelect defaultValue={item}
                onChange={(value)=>onChange(index,value)} />
            </div>
        ))}
    </div>
);


const ROLE_ORDER = ["ORG_ADMIN", "FLEET_MANAGER", "DISPATCHER", "DRIVER"]

const getAccess = (
    role: { permission: { modelId: string; actions: string[] }[] },
    modelId: string
): Access => {
    const access = role.permission.find((item) => item.modelId === modelId);
    if (!access || access.actions.length === 0) return "NO ACCESS";
    const onlyView = access.actions.every((item) => item === "VIEW");
    return onlyView ? "VIEW ONLY" : "FULL";
};

export default function Rbac() {
    const {
        data: menuData,
    } = useGetMenuResponseQuery()



    const {
        data: RoleData
    } = useGetRoleResponseQuery()

    const navigate = useNavigate()

    const [updateRole] = useUpdateResponseMutation()


    const models = (menuData?.data ?? []).flatMap((item) => item.models.map((model)=>({
        ...model,menuId:item._id})))
    const roles = [...(RoleData?.result ?? [])].sort(
        (a, b) => ROLE_ORDER.indexOf(a.roleName) - ROLE_ORDER.indexOf(b.roleName)
    );

    const permission: RowProps[] = models.map((model) => ({
        title: model.modelName,
        values: roles.map((role) => getAccess(role, model.modelId)),
    }));

    const handleChange = async(modelIdx:number,roleIdx:number,access:Access)=>{
        await updateRole({
            roleName:roles[roleIdx].roleName,
            menuId:models[modelIdx].menuId,
            modelId:models[modelIdx].modelId,
            actions:Action[access]
        })
    }

const handleDownload = () => {
    
const escape = (val: string) => `"${String(val).replace(/"/g, '""')}"`
    const header = [
        "Permission Capability", ...roles.map((r) => r.roleName),]
    const rows = permission.map((item) => [item.title, ...item.values])

    const csv = [header, ...rows].map((row) => row.map(escape).join(",")).join("\n")
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "permission-capability-matrix.csv"
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
};
    return (
        // <div className="w-full min-h-screen bg-slate-100 text-slate-800 flex flex-col font-sans  ">
        <div className="bg-white border-b border-slate-200 px-8 py-3  text-xs
       text-slate-500 tracking-wider shadow-2xs sticky top-0 z-50">

            <div className="flex items-start justify-between mt-4 gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-xs font-semibold bg-blue-100 text-blue-600 px-2 py-1 rounded">
                            RBAC CORE MODEL
                        </h1>
                        <span className="ml-2 text-xs font-semibold">v2.4.1</span>
                    </div>
                    <h1 className="text-2xl font-semibold text-black mt-3">RBAC Security Specification & Role Matrix</h1>
                    <p className="text-slate-600 mt-2 max-w-3xl">
                        Detailed permission breakdown for organizational roles across fleet telemetry,
                        order manifest, driver tracking, and billing.
                    </p>
                </div>


                <div className="shrink-0 text-sm font-semibold mt-25  text-slate-800 px-4 py-2 rounded-lg">
                    <Button
                        type="button"
                        className="w-full flex items-center bg-slate-100 text-slate-800 justify-center gap-2 rounded-lg border border-slate-200  py-2.5 font-medium hover:bg-foreground"
                        iconPosition="left"
                        icon={<FaArrowDown className="w-1.5 h-1.5" />}
                        children="Export Matrix CSV"
                        variant="primary"
                    onClick={handleDownload}
                    />
                </div>

            </div>

            <div>
                <div className="mt-4 inline-flex bg-blue-50 p-2 rounded-xl">
                    <h1 className="px-4 py-2 rounded-lg text-sm font-semibold bg-white text-blue-700 shadow-sm">
                        Sidebar Permissions
                    </h1>
                </div>
            </div>

            {/* <div> */}
            <div className="mt-6 w-full ">

                <div className={`${GRID} px-2 md:px-2 lg:px-1 py-3 md:py-4 bg-blue-100 md:text-xs text-sm font-bold tracking-wider text-slate-700`}>
                    <div>PERMISSION CAPABILITY</div>
                    {
                        roles.map((item, i) => (
                            <div key={item.roleName} className="min-w-0 break-words">
                                {item.roleName}
                                <div className="text-blue-500 font-normal">LEVEL{i + 1} </div>
                            </div>
                        ))
                    }
                </div>

                {
                    permission.map((item,i) => (
                        <Row key={item.title} title={item.title} values={item.values}
                        onChange={(col,value)=>handleChange(i,col,value)} />
                    ))
                }

            </div>




            <div className="mt-6 bg-blue-50  p-2">
                <div className="flex items-center gap-2">
                    <span className="text-white font-bold text-2xl rounded bg-blue-800"><RiErrorWarningLine /></span>
                    <div>
                        <h1 className="text-sm text-black font-semibold">Need Custom Permission groups?</h1>
                        <p className="text-xs text-slate-500">you can define customer enterprice RBAC tier in setting price after completing onboard.</p>
                    </div>

                </div>

            </div>

            <div className="flex items-center justify-between mt-10 gap-10 relative">
                <Button
                    type="button"
                    className=" flex items-center bg-white text-slate-800 justify-center gap-2 rounded-lg border border-slate-100  py-2.5 font-medium hover:bg-white"
                    iconPosition="left"
                    icon={<FaArrowLeft className="w-1.5 h-1.5" />}
                    children="Back to Team Roaster"
                    variant="primary"
                    onClick={() => navigate('/auth/onboarding/territories')}
                />
                <span className="text-xs font-mono text-slate-400 absolute right-65">Step 4 of 4</span>
                <Button
                    type="button"
                    className=" flex items-center bg-blue-500 text-white justify-center gap-2 rounded-lg border border-slate-200  py-2.5 font-medium hover:bg-bg-blue-300"
                    iconPosition="right"
                    icon={<FaArrowRight className="w-0.5 h-0.5" />}
                    children="Confirm Roles & Finish Setup"
                    variant="primary"
                    onClick={() => navigate('/auth/onboarding/integrations')}
                />

            </div>

        </div>
        // </div>
    );
}
