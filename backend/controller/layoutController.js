const headers = require('../models/Header');
const footers = require('../models/Footer');

function normalize(body) {
  const elements = Array.isArray(body?.elements) ? body.elements : body?.layout?.elements || [];
  const responsive = body?.responsive && typeof body?.responsive === 'object' ? body.responsive : {};
  return { name: body?.name || 'Layout', elements, responsive };
}

function handlers(model) {
  return {
    list: async (req, res) => {
      const rows = await model.findByWebsite(req.website.id);
      res.json(rows.map((r) => r.toJSON()));
    },
    create: async (req, res) => {
      const row = await model.create({ websiteId: req.website.id, isDefault: false, ...normalize(req.body) });
      res.status(201).json(row.toJSON());
    },
    update: async (req, res) => {
      await model.update(req.row.id, normalize(req.body));
      res.json((await model.findById(req.row.id)).toJSON());
    },
    remove: async (req, res) => {
      await model.remove(req.row.id);
      res.json({ ok: true });
    },
    setDefault: async (req, res) => {
      await model.setDefault(req.website.id, req.row.id);
      res.json((await model.findById(req.row.id)).toJSON());
    },
  };
}

async function listAll(req, res) {
  const [h, f] = await Promise.all([headers.findByWebsite(req.website.id), footers.findByWebsite(req.website.id)]);
  res.json({ headers: h.map((r) => r.toJSON()), footers: f.map((r) => r.toJSON()) });
}

module.exports = {
  headers: handlers(headers),
  footers: handlers(footers),
  listAll,
};
