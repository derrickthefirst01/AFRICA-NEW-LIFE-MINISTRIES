const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

function validate(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result.array().map((entry) => ({
    field: entry.path,
    message: entry.msg,
  }));

  next(new ApiError(422, 'Please check the highlighted fields.', errors));
}

module.exports = validate;
