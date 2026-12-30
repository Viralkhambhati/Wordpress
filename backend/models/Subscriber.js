const { DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

module.exports = sequelize.define('subscribers', {
  websiteId: { type: DataTypes.UUID, unique: 'site_email' },
  email: { type: DataTypes.STRING, unique: 'site_email' },
});
