import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { Input, Button } from "@routeiq/ui";
import { useAppDispatch } from "@/app/store/hooks";
import { setUser } from "@/features/auth/slices/authSlice";
import { loginFormFields, type FormFieldConfig } from "@/features/auth/loginForm";
import { loginSchema } from "@/features/auth/login.schema";
import { useLoginMutation } from "@/features/auth/api/authApi";
import { CiLock } from "react-icons/ci";
import { BsArrowRight } from "react-icons/bs";
import { IoEyeOffOutline, IoEyeOutline } from "react-icons/io5";
import { Auth_Storage_Keys, setAuthTokens } from "@/features/auth/api/token";
import { toast, ToastContainer } from "react-toastify";
import { LoginFormValues } from "@/features/auth/types/login.types";

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loginUser, { isLoading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
    },
    mode: "onTouched",
    resolver: async (values) => {
      const { error, value } = loginSchema.validate(values, {
        abortEarly: false,
        stripUnknown: true,
      });

      if (!error) {
        return { values: value, errors: {} };
      }

      return {
        values: {},
        errors: error.details.reduce<Record<string, { type: string; message: string }>>(
          (allErrors, currentError) => {
            const key = currentError.path[0] as string;
            allErrors[key] = {
              type: currentError.type,
              message: currentError.message,
            };
            return allErrors;
          },
          {}
        ),
      };
    },
  });

const onLoginSubmit = async (data: LoginFormValues) => {
  setServerError(null);

  try {
    const response = await loginUser({
      orgCode: data.orgCode,
      email: data.email,
      password: data.password,
      rememberMe: data.rememberMe,
    }).unwrap();

    sessionStorage.setItem(Auth_Storage_Keys.ORG_CODE, data.orgCode.trim().toUpperCase());

    if (response?.accessToken) {
      setAuthTokens(response.accessToken, response.refreshToken);
    }

    if (response?.user) {
      const userPayload = {
        id: response.user.id,
        name: response.user.name,
        role: response.user.roleName,
        email: response.user.email,
      };

      dispatch(setUser(userPayload));
      localStorage.setItem(Auth_Storage_Keys.USER, JSON.stringify(userPayload));
    }

    toast.success("Login successful!", {
      autoClose: 1200,
      onClose: () => {
        navigate("/auth/verifyotp", {
          replace: true,
          state: {
            email: data.email,
            orgCode: data.orgCode.trim().toUpperCase(),
          },
        });
      },
    });
  } catch (err: any) {
    toast.error("Invalid credentials");
  }
};
  return (
    <div className="w-full max-w-105 rounded-2xl bg-primary-foreground p-7 sm:p-9 shadow-2xl border border-slate-100">
      <ToastContainer autoClose={2000}/>
      <div className="mb-6">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-dark">
          Sign in to RouteIQ
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground font-medium">
          Use your organization credentials
        </p>
      </div>

      <form onSubmit={handleSubmit(onLoginSubmit)} className="space-y-4">
        {loginFormFields.fields.map((field: FormFieldConfig) => {
          const isPasswordField = field.name === "password";
          const currentType = isPasswordField
            ? showPassword
              ? "text"
              : "password"
            : field.type;

          return (
            <Input
              key={field.name}
              id={field.name}
              label={field.label}
              labelColor="text-dark"
              type={currentType}
              placeholder={field.placeholder}
              autoComplete={field.autoComplete}
              required={field.mandatory}
              error={errors[field.name]?.message}
              iconPosition="right"
              className="bg-foreground border border-slate-300 py-1 focus:bg-white text-slate-800 rounded-lg"
              {...register(field.name)}
              icon={
                isPasswordField ? (
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="relative text-slate-400 hover:text-slate-600 focus:outline-none p-1 pointer-events-auto"
                    tabIndex={-1}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <IoEyeOffOutline className="w-4 h-4" />
                    ) : (
                      <IoEyeOutline className="w-4 h-4" />
                    )}
                  </button>
                ) : undefined
              }
            />
          );
        })}

        <div className="flex justify-end text-xs -mt-8">
          <Link
            to="/auth/forgot-password"
            className="font-medium text-primary hover:underline cursor-pointer"
          >
            Forgot password?
          </Link>
        </div>

        {serverError && (
          <div
            className="rounded-md bg-red-50 p-2.5 text-xs text-danger border border-red-200"
            role="alert"
          >
            {serverError}
          </div>
        )}

        <Button
          type="submit"
          disabled={isLoading}
          iconPosition="right"
          icon={<BsArrowRight className="w-4 h-4" />}
          className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-blue-700 active:scale-[0.99] transition-all"
          children={isLoading ? "Signing in..." : "Sign in"}
        />

        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-slate-200" />
          <span className="absolute bg-primary-foreground px-3 text-[11px] font-medium uppercase text-slate-400">
            OR
          </span>
        </div>

        <Button
          type="button"
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-primary-foreground py-2.5 font-medium hover:bg-foreground"
          iconPosition="left"
          icon={<CiLock className="w-3.5 h-3.5 text-dark" />}
          children="Continue with SSO"
          variant="primary"
        />
      </form>
    </div>
  );
}

