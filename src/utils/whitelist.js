function pick(obj, allowedFields = []) {
  const out = {};
  allowedFields.forEach(f => {
    if (Object.prototype.hasOwnProperty.call(obj, f)) out[f] = obj[f];
  });
  return out;
}

module.exports = { pick };
