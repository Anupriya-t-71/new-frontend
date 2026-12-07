import Joi from "joi";
import { commonFields } from "@routeiq/validation";

export const createOrderSchema = Joi.object({
  customerName: commonFields.name.required(),

  customerPhone: commonFields.phone.required(),

  pickupAddress: Joi.string()
    .trim()
    .min(5)
    .required(),

  deliveryAddress: Joi.string()
    .trim()
    .min(5)
    .required(),
});