const { DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

module.exports = sequelize.define('submissions', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  websiteId: DataTypes.UUID,
  pageId: DataTypes.UUID,
  form: DataTypes.STRING,
  data: DataTypes.JSON,
});
