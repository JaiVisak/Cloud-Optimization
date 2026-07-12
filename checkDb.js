import { sequelize } from './server/config/db.js';
import AwsAccount from './server/models/AwsAccount.js';

async function check() {
  await sequelize.sync();
  const accounts = await AwsAccount.findAll();
  console.log('AwsAccounts in DB:', JSON.stringify(accounts, null, 2));
  process.exit(0);
}

check();
