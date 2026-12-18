function parseValue(raw, rule) {
  if (raw === undefined || raw === null || raw === '') {
    return undefined;
  }
  if (rule.type === 'string' || rule.type === 'enum' || rule.type === 'date') {
    return String(raw).trim();
  }
  if (rule.type === 'number' || rule.type === 'integer') {
    const num = Number(raw);
    return Number.isNaN(num) ? raw : num;
  }
  return raw;
}

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const input = req[source] || {};
    const errors = {};
    const cleaned = {};

    for (const [field, rule] of Object.entries(schema)) {
      const value = parseValue(input[field], rule);

      if (value === undefined || value === '') {
        if (rule.required) {
          errors[field] = `${rule.label || field} is required`;
        } else if (rule.default !== undefined) {
          cleaned[field] = rule.default;
        }
        continue;
      }

      if (rule.type === 'string') {
        if (typeof value !== 'string') {
          errors[field] = `${rule.label || field} must be a string`;
        } else {
          if (rule.min !== undefined && value.length < rule.min) {
            errors[field] = `${rule.label || field} must be at least ${rule.min} characters`;
          }
          if (rule.max !== undefined && value.length > rule.max) {
            errors[field] = `${rule.label || field} must be at most ${rule.max} characters`;
          }
        }
      } else if (rule.type === 'number') {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          errors[field] = `${rule.label || field} must be a valid number`;
        } else {
          if (rule.min !== undefined && value < rule.min) {
            errors[field] = `${rule.label || field} must be at least ${rule.min}`;
          }
          if (rule.max !== undefined && value > rule.max) {
            errors[field] = `${rule.label || field} must be at most ${rule.max}`;
          }
        }
      } else if (rule.type === 'integer') {
        if (typeof value !== 'number' || !Number.isInteger(value)) {
          errors[field] = `${rule.label || field} must be an integer`;
        } else {
          if (rule.min !== undefined && value < rule.min) {
            errors[field] = `${rule.label || field} must be at least ${rule.min}`;
          }
          if (rule.max !== undefined && value > rule.max) {
            errors[field] = `${rule.label || field} must be at most ${rule.max}`;
          }
        }
      } else if (rule.type === 'enum') {
        if (!Array.isArray(rule.values) || !rule.values.includes(value)) {
          errors[field] = `${rule.label || field} must be one of: ${rule.values.join(', ')}`;
        }
      } else if (rule.type === 'date') {
        const parsed = Date.parse(value);
        if (Number.isNaN(parsed)) {
          errors[field] = `${rule.label || field} must be a valid date`;
        }
      }

      cleaned[field] = value;
    }

    if (Object.keys(errors).length > 0) {
      const err = new Error('Validation failed');
      err.status = 400;
      err.name = 'ValidationError';
      err.errors = errors;
      err.values = input;
      err.isForm = source === 'body';
      return next(err);
    }

    req.validated = cleaned;
    next();
  };
}

module.exports = validate;
