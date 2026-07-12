import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';
import bcrypt from 'bcryptjs';

const User = sequelize.define('User', {
  _id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  role: {
    type: DataTypes.ENUM('Admin', 'Cloud Engineer', 'Viewer'),
    defaultValue: 'Viewer',
  },
  status: {
    type: DataTypes.ENUM('Active', 'Suspended', 'Pending'),
    defaultValue: 'Pending',
  },
  otp: {
    type: DataTypes.JSON,
    allowNull: true,
  },
  avatar: {
    type: DataTypes.STRING,
    defaultValue: '',
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: {
      language: 'en',
      theme: 'dark',
      emailAlerts: true,
      cloudProvider: 'All',
      aiAutoOptimize: false,
      backupSchedule: 'Daily',
    },
  }
}, {
  timestamps: true,
  hooks: {
    beforeSave: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    }
  }
});

User.prototype.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default User;
