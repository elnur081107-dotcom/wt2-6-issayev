function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const isApi = req.originalUrl.startsWith('/api/');

  if (status >= 500) {
    console.error(err.stack || err);
  }

  if (isApi) {
    const payload = {
      error: err.name || (status === 404 ? 'NotFound' : 'ServerError'),
      message: status >= 500 ? 'Internal server error' : err.message
    };
    if (err.errors) {
      payload.details = err.errors;
    }
    return res.status(status).json(payload);
  }

  if (err.isForm && (status === 400 || status === 409)) {
    const isEdit = Boolean(req.params && req.params.id);
    return res.status(status).render('trips/form', {
      title: isEdit ? 'Edit Trip' : 'New Trip',
      action: isEdit ? `/trips/${req.params.id}` : '/trips',
      submitLabel: isEdit ? 'Save Changes' : 'Create Trip',
      trip: { ...(req.item || {}), ...(err.values || {}) },
      errors: err.errors || { form: err.message }
    });
  }

  res.status(status).render('error', {
    title: `Error ${status}`,
    status,
    message: status >= 500 ? 'Something went wrong on the server.' : err.message
  });
}

module.exports = errorHandler;
