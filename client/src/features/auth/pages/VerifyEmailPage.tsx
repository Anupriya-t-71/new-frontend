import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@routeiq/ui";
import { IoMailOutline, IoArrowBackOutline } from "react-icons/io5";
import { FiExternalLink, FiRefreshCw, FiInfo } from "react-icons/fi";


const content = [
  {
    id: 1,
    type: "heading",
    text: "Check your email",
  },
  {
    id: 2,
    type: "description",
    text: "We have sent password reset instructions to:",
  },
  {
    id: 3,
    type: "expiry",
    text: "The reset link will expire in",
    boldText: "15 minutes.",
    remainingText:
      "If you don't see the email, check your spam folder or contact your fleet admin.",
  },
];


const statusInfo = [
  {
    id: 1,
    label: "REQUEST LOGGED :",
    value: "14 : 32 IST",
  },
  {
    id: 2,
    label: "SECURED (TLS)",
    value: "●",
  },
];

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "your registered email";

  const handleOpenEmail = () => {
    window.open("https://mail.google.com", "_blank", "noopener,noreferrer");
  };

  const handleResend = () => {
    console.log("Resend reset link to:", email);
  };

 
  return (
    <div>
      <main className="flex flex-1 items-center justify-center py-8">
        <div className="w-full max-w-[390px] rounded-xl border border-slate-200 bg-primary-foreground p-6 shadow-2xl sm:p-8">
          {content
            .filter((item) => item.type === "heading")
            .map((item) => (
              <div key={item.id} className="mb-4 flex items-center gap-3">
                <IoMailOutline className="h-5 w-5 text-primary" />
                <h1 className="text-xl font-bold text-slate-900">{item.text}</h1>
              </div>
            ))}

          {content
            .filter((item) => item.type === "description")
            .map((item) => (
              <p key={item.id} className="mt-1 text-xs font-medium text-slate-600">
                {item.text}
              </p>
            ))}

          <div className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
            <span className="text-sm text-slate-500">@</span>
            <span className="flex-1 break-all text-xs font-semibold text-slate-800">{email}</span>
            <span className="font-bold text-primary">✓</span>
          </div>

          {content
            .filter((item) => item.type === "expiry")
            .map((item) => (
              <div
                key={item.id}
                className="mt-3 flex gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3"
              >
                <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p className="text-[11px] leading-4 text-slate-800">
                  {item.text} <strong>{item.boldText}</strong> {item.remainingText}
                </p>
              </div>
            ))}

        <div>
            <Button
                    type="submit"
                    iconPosition="left"
                    onClick={handleOpenEmail}
                    icon={<FiExternalLink className="w-4 h-4" />}
                    className="w-full mt-4 flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-blue-700 active:scale-[0.99] transition-all"
                    children={"Open email app"}
                  />
                  </div>
                  <div className="mt-2">
                  <Button 
                  onClick={handleResend}
                    type="submit"
                    iconPosition="left"
                    icon={<FiRefreshCw className="w-4 h-4" />}
                    className="w-full flex items-center justify-center gap-2 border !bg-blue-50 !border-slate-200 !bg shadow-none rounded-lg border "
                    children={"Resend reset link"}
                  />
        </div>

          <div className="mt-5 flex items-center justify-between pb-4 text-[12px] text-slate-500">
            {statusInfo.map((status) => (
              <span key={status.id}>
                {status.id === 1 && "◷"}
                {status.label}{" "}
                {status.id === 1 ? (
                  <strong className="font-bold text-">{status.value}</strong>
                ) : (
                  <span className="text-primary">{status.value}</span>
                )}
              </span>
            ))}
          </div>

          <div className="pt-4 text-center">
            <Button
              type="button"
              onClick={() => navigate("/auth/login")}
              variant="modalbutton"
              icon={<IoArrowBackOutline className="h-4 w-4 " />}
              className="inline-flex items-center justify-center gap-1 text-sm font-semibold text-primary "
              children="Back to sign in"
            />
             
          </div>
        </div>
      </main>
    </div>
  );
}
