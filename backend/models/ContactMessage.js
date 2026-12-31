const { DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

module.exports = sequelize.define('contact_messages', {
  id: { type: DataTypes.UUID, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
  name: DataTypes.STRING,
  email: DataTypes.STRING,
  service: DataTypes.STRING,
  message: DataTypes.TEXT,
});
