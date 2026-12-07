import React, { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { otpDetails, type OtpFieldConfig } from "@/features/auth/loginForm";
import { otpSchema } from "@/features/auth/login.schema";
import { IoIosArrowBack } from "react-icons/io";
import { GoArrowRight } from "react-icons/go";
import { Button } from "@routeiq/ui";
import { OtpFormValues } from "@/features/auth/types/login.types"

export default function OtpVerificationPage() {
  const navigate = useNavigate();
  const [timeLeft, setTimeLeft] = useState(102); // 01:42 timer
  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    defaultValues: {
      email: "+91 ••••• •9705",
      otp: "",
    },
    mode: "onTouched",
    resolver: async (values) => {
      const { error, value } = otpSchema.validate(values, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (!error) return { values: value, errors: {} };

      return {
        values: {},
        errors: error.details.reduce<Record<string, { type: string; message: string }>>(
          (allErrors, cur) => {
            const key = cur.path[0] as string;
            allErrors[key] = { type: cur.type, message: cur.message };
            return allErrors;
          },
          {}
        ),
      };
    },
  });

  const otpValue = watch("otp") || "";

  // Timer countdown
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const remainingSecs = sec % 60;
    return `${String(mins).padStart(2, "0")}:${String(remainingSecs).padStart(2, "0")}`;
  };

  // Handle single digit input
  const handleOtpBoxChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "");
    const char = val.slice(-1);

    const currentArr = otpValue.padEnd(6, " ").split("");
    currentArr[index] = char || " ";

    const cleanOtp = currentArr.join("").trimEnd();
    setValue("otp", cleanOtp, { shouldValidate: true, shouldDirty: true });

    if (char && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }
  };

  // Handle backspace navigation
  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      if (!otpValue[index] && index > 0) {
        otpInputsRef.current[index - 1]?.focus();
      }
    }
  };

  // Full 6-digit OTP paste support
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    setValue("otp", pastedData, { shouldValidate: true, shouldDirty: true });

    // Focus last filled box
    const targetIndex = Math.min(pastedData.length, 5);
    otpInputsRef.current[targetIndex]?.focus();
  };

  const onOtpSubmit = (_data: OtpFormValues) => {
    navigate("/auth/selecthub", { replace: true });
  };

  return (
    <div className="w-full max-w-105 rounded-2xl bg-primary-foreground p-7 sm:p-9 shadow-2xl border border-slate-100">
      <Button
        type="button"
        onClick={() => navigate("/auth/login")}
        className="items-center gap-1.5 text-xs font-semibold -mx-3 flex"
        children="Back to sign in"
        icon={<IoIosArrowBack />}
        variant="modalbutton"
      />

      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-dark">
          Two-step verification
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Enter the 6-digit code sent to your registered mobile ending in{" "}
          <span className="font-semibold text-dark">+91 ••••• •9705</span>
        </p>
      </div>

      <form onSubmit={handleSubmit(onOtpSubmit)} className="space-y-5">
        <input type="hidden" {...register("otp")} />

        {otpDetails.fields.map((field: OtpFieldConfig) => {
          if (field.fieldType === "otp-boxes") {
            return (
              <div key={field.name} className="space-y-2">
                <label className="text-xs font-semibold text-dark block">
                  {field.label}
                  {field.mandatory && <span className="text-destructive"> *</span>}
                </label>
                <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
                  {Array.from({ length: 6 }).map((_, index) => (
                    <input
                      key={index}
                      ref={(el) => {
                        otpInputsRef.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={index === 0 ? "one-time-code" : "off"}
                      maxLength={1}
                      value={otpValue[index] || ""}
                      onChange={(e) => handleOtpBoxChange(index, e)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={handlePaste}
                      className="h-12 w-full text-center text-lg font-bold rounded-lg border border-slate-200 bg-slate-50 text-dark focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
                    />
                  ))}
                </div>

                {errors.otp && (
                  <p className="text-[11px] text-destructive mt-1 font-medium" role="alert">
                    {errors.otp.message}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400 font-medium">
                    Expires in{" "}
                    <span className="text-dark font-semibold">{formatTimer(timeLeft)}</span>
                  </span>
                  <Button
                    type="button"
                    disabled={timeLeft > 0}
                    onClick={() => setTimeLeft(102)}
                    className="font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:text-primary hover:underline cursor-pointer"
                    children="Resent Code"
                    variant="modalbutton"
                  />
                </div>
              </div>
            );
          }
          return null;
        })}

        <Button
          type="submit"
          disabled={isSubmitting || otpValue.length < 6}
          iconPosition="right"
          icon={<GoArrowRight className="w-4 h-4" />}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold shadow-md active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all text-primary-foreground"
          children="Verify & proceed to operations"
          variant="primary"
        />
        <hr className="mb-0"/>
        <div className="text-center">
          <Button
            type="button"
            className="text-xs text-foreground-secondary hover:text-primary hover:underline font-medium"
            children="Try another verification method (Authenticator app)"
            variant="modalbutton"
          />
        </div>
      </form>
    </div>
  );
}