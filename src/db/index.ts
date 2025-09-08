import { Sequelize, Options } from "sequelize";
import configs from '../config/config'

const env = process.env.NODE_ENV || "development";
const config = (configs as { [key: string]: Options })[env];
const sequelize: Sequelize = new Sequelize({
  ...config,
  logging: ["development", "uat"].includes(env) ? console.log : false,
  define: {
    underscored: true,
  },
});

// Add global hook to log inserts
sequelize.addHook('afterCreate', (instance) => {
  console.log(`New row inserted into ${instance.constructor.name}:`, instance.toJSON());
});

const db: any = {};

db.sequelize = sequelize;
db.Sequelize = Sequelize;

// Check if the database is connected successfully
sequelize
  .authenticate()
  .then(() => {
    console.log(`✅ ${sequelize.getDatabaseName()} Database connected successfully!`);
  })
  .catch((err) => {
    console.error("❌ Unable to connect to the database:", err);
  });

export default db;
