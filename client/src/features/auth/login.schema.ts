import { Joi, commonFields } from "@routeiq/validation";
export const loginSchema = Joi.object({
  orgCode: Joi.string().trim().required().messages({
    "string.empty": "Organization code is required",
  }),
  email: commonFields.email.required(),
  password: Joi.string().min(6).required(),
  rememberMe: Joi.boolean().optional(),
});

export const otpSchema = Joi.object({
  otp: Joi.string()
    .length(6)
    .pattern(/^[0-9]+$/)
    .required()
    .messages({
      "string.length": "OTP must 6 digit",
      "string.empty": "Need Authentication code",
    }),
});