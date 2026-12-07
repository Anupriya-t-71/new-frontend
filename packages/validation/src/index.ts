import Joi from "joi";
export { Joi };
export const commonFields = {
  name: Joi.string().trim().min(2).max(100),
  email: Joi.string()
    .trim()
    .email({ tlds: { allow: false } }),
  phone: Joi.string().trim(),
  latitude: Joi.number().min(-90).max(90),
  longitude: Joi.number().min(-180).max(180),
};
export function validateForm<T>(schema: Joi.ObjectSchema<T>, values: unknown) {
  return schema.validate(values, { abortEarly: false, stripUnknown: true });
}
