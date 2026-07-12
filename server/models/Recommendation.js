import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const Recommendation = sequelize.define('Recommendation', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  resource_id: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  recommendation: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  priority: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  estimated_savings: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  confidence_score: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  }
}, {
  tableName: 'recommendations',
  timestamps: false,
});

export default Recommendation;
