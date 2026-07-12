import { DataTypes } from 'sequelize';
import { sequelize } from '../config/db.js';

const OptimizationReport = sequelize.define('OptimizationReport', {
  _id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  reportDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  totalEstimatedSavings: {
    type: DataTypes.DOUBLE,
    defaultValue: 0,
  },
  totalRecommendations: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  highImpactCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  summaryData: {
    type: DataTypes.JSON, // Stores breakdown by category
    allowNull: true,
  }
}, {
  tableName: 'optimization_reports',
  timestamps: false,
});

export default OptimizationReport;
