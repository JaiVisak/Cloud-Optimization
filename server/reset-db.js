import mysql from 'mysql2/promise';

const reset = async () => {
  const connection = await mysql.createConnection({ host: 'localhost', user: 'root', password: 'root' });
  await connection.query(`DROP DATABASE IF EXISTS \`ai_cloud_opt\`;`);
  await connection.query(`CREATE DATABASE \`ai_cloud_opt\`;`);
  await connection.end();
  console.log("Database reset!");
};

reset();
