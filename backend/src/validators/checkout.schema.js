const Joi = require("joi");

const name = Joi.string().trim().min(2).max(30);
const email = Joi.string().trim().email().max(254);
const phone = Joi.string()
  .trim()
  .pattern(/^\+?[0-9]{8,15}$/)
  .required()
  .messages({
    "any.required": "phone is required",
    "string.empty": "phone is required",
    "string.pattern.base": "phone must be 8-15 digits, optional leading +",
  });


module.exports = Joi.object({
  firstName: name.required(),
  lastName: name.required(),
  email: email.required(),
  phone: phone.required(),

  country: Joi.string().trim().min(2).max(56).required(),
  address1: Joi.string().trim().min(5).max(100).required(),
  address2: Joi.string().trim().max(100).allow("").default(""),
  city: Joi.string().trim().min(2).max(60).required(),
  postcode: Joi.string().trim().min(3).max(12).required(),

  deliveryOption: Joi.string().valid("standard", "nextday").default("standard"),
  paymentMethod: Joi.string().valid("card", "paypal").required(),
});
