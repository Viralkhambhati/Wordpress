const headers = require('../models/Header');
const footers = require('../models/Footer');

function normalize(body) {
  const elements = Array.isArray(body?.elements) ? body.elements : body?.layout?.elements || [];
  const responsive = body?.responsive && typeof body?.responsive === 'object' ? body.responsive : {};
  return { name: body?.name || 'Layout', elements, responsive };
}

function handlers(model) {
  return {
    list: (req, res) => res.json(model.findByWebsite(req.website.id)),
    create: (req, res) => res.status(201).json(model.create({ websiteId: req.website.id, isDefault: false, ...normalize(req.body) })),
    update: (req, res) => res.json(model.update(req.row.id, normalize(req.body))),
    remove: (req, res) => {
      model.remove(req.row.id);
      res.json({ ok: true });
    },
    setDefault: (req, res) => {
      model.setDefault(req.website.id, req.row.id);
      res.json(model.findById(req.row.id));
    },
  };
}

function listAll(req, res) {
  res.json({ headers: headers.findByWebsite(req.website.id), footers: footers.findByWebsite(req.website.id) });
}

module.exports = {
  headers: handlers(headers),
  footers: handlers(footers),
  listAll,
};