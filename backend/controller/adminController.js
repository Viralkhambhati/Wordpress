const users = require('../models/User');
const websites = require('../models/Website');
const pages = require('../models/Page');
const media = require('../models/Media');
const Subscriber = require('../models/Subscriber');
const ContactMessage = require('../models/ContactMessage');
const adminModels = require('../models/Admin');

async function stats(req, res) {
  const [u, w, p, m] = await Promise.all([users.findAll(), websites.findAll(), pages.findAll(), media.findAll()]);
  res.json({ users: u.filter((x) => x.role !== 'admin').length, websites: w.length, pages: p.length, media: m.length });
}

async function listUsers(req, res) {
  const [us, sites, subs] = await Promise.all([users.findAll(), websites.findAll(), Subscriber.findAll()]);
  res.json(us.map((u) => {
    const { password, ...rest } = u.toJSON();
    const own = sites.filter((w) => w.userId === u.id);
    const ids = new Set(own.map((w) => w.id));
    return { ...rest, websites: own.map((w) => w.name), subscriberCount: subs.filter((s) => ids.has(s.websiteId)).length };
  }));
}

async function listSubscribers(req, res) {
  const [subs, sites, us] = await Promise.all([Subscriber.findAll({ order: [['createdAt', 'DESC']] }), websites.findAll(), users.findAll()]);
  res.json(subs.map((s) => {
    const site = sites.find((w) => w.id === s.websiteId);
    const owner = us.find((u) => u.id === site?.userId);
    return { id: s.id, email: s.email, createdAt: s.createdAt, website: site?.name || 'Deleted website', owner: owner?.name || '', ownerEmail: owner?.email || '' };
  }));
}

async function listMessages(req, res) {
  res.json(await ContactMessage.findAll({ order: [['createdAt', 'DESC']] }));
}

async function removeUser(req, res) {
  await users.remove(req.params.id);
  res.json({ ok: true });
}

async function listServices(req, res) {
  res.json((await adminModels.findAllServices()).map((s) => s.toJSON()));
}

async function createService(req, res) {
  const s = await adminModels.createService(req.body || {});
  res.status(201).json(s.toJSON());
}

async function updateService(req, res) {
  const s = await adminModels.updateService(req.params.id, req.body || {});
  res.json(s ? s.toJSON() : s);
}

async function removeService(req, res) {
  await adminModels.removeService(req.params.id);
  res.json({ ok: true });
}

async function listTemplates(req, res) {
  res.json((await adminModels.findAllTemplates()).map((t) => t.toJSON()));
}

async function createTemplate(req, res) {
  const t = await adminModels.createTemplate(req.body || {});
  res.status(201).json(t.toJSON());
}

async function updateTemplate(req, res) {
  const t = await adminModels.updateTemplate(req.params.id, req.body || {});
  res.json(t ? t.toJSON() : t);
}

async function removeTemplate(req, res) {
  await adminModels.removeTemplate(req.params.id);
  res.json({ ok: true });
}

module.exports = {
  stats, listUsers, removeUser, listSubscribers, listMessages,
  listServices, createService, updateService, removeService,
  listTemplates, createTemplate, updateTemplate, removeTemplate,
};
