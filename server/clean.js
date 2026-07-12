import dotenv from 'dotenv';
import { sequelize } from './config/db.js';

dotenv.config();

const clean = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
    await sequelize.query('TRUNCATE TABLE CloudResources');
    await sequelize.query('TRUNCATE TABLE ResourceMetrics');
    await sequelize.query('TRUNCATE TABLE Billings');
    await sequelize.query('TRUNCATE TABLE Recommendations');
    await sequelize.query('TRUNCATE TABLE Alerts');
    await sequelize.query('TRUNCATE TABLE ActivityLogs');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('Database successfully cleared of fake data!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

clean();
