const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/pg');

const User = sequelize.define('users', {
  id: { 
    type: DataTypes.UUID, 
    primaryKey: true, 
    defaultValue: DataTypes.UUIDV4 
  },
  name: DataTypes.STRING,
  email: { 
    type: DataTypes.STRING, 
    unique: true 
  },
  password: DataTypes.STRING,
  role: { 
    type: DataTypes.STRING, 
    defaultValue: 'customer' 
  },
}, { 
  timestamps: true, 
  underscored: false 
});

async function create(user) { 
  return User.create(user); 
}
function findByEmail(email) { 
  return User.findOne({ where: { email } });
}
async function findById(id) { 
  return User.findByPk(id); 
}
async function findAll() { 
  return User.findAll(); 
}
async function update(id, data) { 
  await User.update(data, { where: { id } }); 
  return User.findByPk(id); 
}
async function remove(id) { 
  return User.destroy({ where: { id } }); 
}
async function findByRole(role) { 
  return User.findAll({ where: { role } }); 
}

module.exports = { create, findByEmail, findById, findAll, update, remove, findByRole };
