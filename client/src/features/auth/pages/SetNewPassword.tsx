import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { BsEye, BsEyeSlash, BsCheckCircle, BsCircle, BsArrowRight } from "react-icons/bs";
import { Button, Input } from "@routeiq/ui"; 
import { useResetPasswordMutation } from "@routeiq/api/rootApi";

export default function SetNewPassword() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token"); 
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const hasMinLength = password.length >= 8;
  const hasUpperLower = /(?=.*[a-z])(?=.*[A-Z])/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const passedCount = [hasMinLength, hasUpperLower, hasNumber, hasSpecial].filter(Boolean).length;
  const isMatch = password !== "" && password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passedCount === 4 && isMatch) {
      try {
        await resetPassword({ 
          token, 
          newPassword: password,
          confirmPassword: confirmPassword
        }).unwrap();

        navigate("/auth/passwordupdate"); 
      } catch (error: any) {
        console.error("Password reset failed:", error);
        alert("Failed to reset password. Link may be expired or invalid.");
      }
    }
  };

  return (
    <div className="w-full max-w-[440px] rounded-2xl bg-white p-6 sm:p-9 shadow-2xl border border-slate-100">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="text-sm text-slate-500 hover:text-slate-800 mb-4 flex items-center gap-1 font-medium cursor-pointer"
      >
        &lt; Back to sign in
      </button>
      <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
        Set new password
      </h1>
      <p className="mt-1 text-sm text-slate-500 font-medium leading-relaxed mb-6">
        Must be at least 8 characters and contain a mix of letters, numbers, and symbols.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              NEW PASSWORD
            </label>
            <span className="text-xs font-bold text-slate-700 uppercase">
              STRENGTH:{" "}
              <span className={passedCount === 4 ? "text-green-600" : "text-amber-600"}>
                {passedCount === 4 ? "STRONG" : passedCount >= 2 ? "MEDIUM" : "WEAK"}
              </span>
            </span>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              size="md"
              className="bg-white text-slate-900"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10 cursor-pointer"
            >
              {showPassword ? <BsEyeSlash className="w-4 h-4" /> : <BsEye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              OPERATIONAL POLICY SPEC
            </span>
            <span className="text-xs font-bold text-slate-700">
              {passedCount} / 4 PASSED
            </span>
          </div>

          <div className="space-y-1.5 text-xs font-medium text-slate-600">
            <div className="flex items-center gap-2">
              {hasMinLength ? <BsCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <BsCircle className="w-3.5 h-3.5 text-slate-400" />}
              <span>At least 8 characters</span>
            </div>
            <div className="flex items-center gap-2">
              {hasUpperLower ? <BsCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <BsCircle className="w-3.5 h-3.5 text-slate-400" />}
              <span>At least one uppercase and one lowercase letter</span>
            </div>
            <div className="flex items-center gap-2">
              {hasNumber ? <BsCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <BsCircle className="w-3.5 h-3.5 text-slate-400" />}
              <span>At least one number (0-9)</span>
            </div>
            <div className="flex items-center gap-2">
              {hasSpecial ? <BsCheckCircle className="w-3.5 h-3.5 text-green-600" /> : <BsCircle className="w-3.5 h-3.5 text-slate-400" />}
              <span>At least one special character (!@#$%^&*)</span>
            </div>
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-bold tracking-wider text-slate-700 uppercase">
              CONFIRM NEW PASSWORD
            </label>
            {confirmPassword && (
              <span className={`text-xs font-bold ${isMatch ? "text-green-600" : "text-red-500"}`}>
                {isMatch ? "MATCH CONFIRMED" : "NOT MATCHING"}
              </span>
            )}
          </div>
          <div className="relative">
            <Input
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••••••"
              size="md"
              className="bg-white text-slate-900"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 z-10 cursor-pointer"
            >
              {showConfirmPassword ? <BsEyeSlash className="w-4 h-4" /> : <BsEye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={passedCount !== 4 || !isMatch || isLoading}
          icon={<BsArrowRight />}
          iconPosition="right"
          className={`w-full py-3 ${
            passedCount === 4 && isMatch
              ? "bg-blue-500 hover:bg-blue-600 text-white cursor-pointer"
              : "bg-blue-300 text-white cursor-not-allowed"
          }`}
        >
          {isLoading ? "Resetting..." : "Reset password & continue"}
        </Button>
      </form>
    </div>
  );
}

