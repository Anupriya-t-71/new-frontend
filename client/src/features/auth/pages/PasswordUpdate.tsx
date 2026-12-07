
import { BsArrowRight, BsShield, BsCheckCircle } from "react-icons/bs";
import { useNavigate} from "react-router-dom";
import { Button } from "@routeiq/ui";
import { AccountDetails } from "@/features/auth/types/login.types";
export const accountList: AccountDetails[] = [
    {
        orgCode:"MAH-LOGIX",
        email: "rajesh.kumar@mahlogix.in",
        updated: "04 OCT 2026 - 06:14 IST"
    }
];
export default function PasswordUpdate() {
    const navigate = useNavigate();
    const handleSignin = () => {
        navigate("/auth/login")
    }
    return (
        <div className="w-full max-w-[440px] rounded-2xl bg-primary-foreground p-6 sm:p-9 shadow-2xl border border-slate-100">
            <div className="mb-3 bg-green-100 rounded-full w-10 h-10 flex items-center justify-center">
               <span><BsCheckCircle className="w-5 h-5 text-green-600" /></span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-dark">
                Password updated successfully
            </h1>
            <p className="mt-2 text-sm text-muted-foreground font-medium leading-6 mb-6">
                Your organization credentials have been updated. You can now sign in with your new password to access RouteIQ Operations.
            </p>
            <div className="rounded-lg border border-slate-300 bg-slate-50 p-4 mb-6">
                {accountList.map((item) => (
                    <div key={item.orgCode} className="mb-6">
                        <div className="flex justify-between gap-2 mb-2">
                            <span className="text-sm text-muted-foreground font-medium">Account:</span>
                            <span className="font-semibold text-sm text-dark break-all">{item.email}</span>
                        </div>
                        <div className="flex justify-between gap-2">
                            <span className="text-sm text-muted-foreground font-medium">Updated:</span>
                            <span className="font-semibold text-sm text-dark break-all">{item.updated}</span>
                        </div>

                    </div>
                ))}
                <div className=" rounded-lg mt-2 flex gap-2 bg-slate-100 p-2">
                    <span><BsShield className="w-4 h-4 text-primary" /></span>
                    <p className="text-primary text-xs font-medium tracking-tight">All other active sessions have been safely logged out.</p>
                </div>
            </div>
            <Button
                type="button"
                onClick={handleSignin}
                iconPosition="right"
                icon={<BsArrowRight className="w-4 h-4" />}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-600 active:scale-[0.99] py-3 text-sm font-semibold text-white shadow-md transition-all"
                children="Sign in to RouteIQ"
            />

            <p className="mt-3 text-xs text-center text-muted-foreground font-medium">Need help? Contact fleet hub admin or call <span className="font-semibold text-sm text-dark hover:text-blue-600">1800-ROUT-IQ</span></p>
        </div>
    )
}

