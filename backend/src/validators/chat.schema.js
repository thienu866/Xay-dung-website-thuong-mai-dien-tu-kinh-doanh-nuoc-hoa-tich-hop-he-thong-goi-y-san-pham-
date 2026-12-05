const Joi = require("joi");

const chatSchema = {
  body: Joi.object({
    message: Joi.string().trim().min(1).max(1000).required(),
    history: Joi.array().items(
      Joi.object({
        role: Joi.string().valid("user", "assistant").required(),
        content: Joi.string().max(2000).required(),
      })
    ).optional()
  }),
};

module.exports = { chatSchema };
