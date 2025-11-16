function sendSuccess(res, data = {}, message = 'OK', status = 200) {
  return res.status(status).json({ success: true, message, data });
}

function sendError(res, message = 'Error', status = 500) {
  return res.status(status).json({ success: false, message });
}

module.exports = { sendSuccess, sendError };
