const { MongoClient } = require('mongodb');

// REPLACE THIS WITH YOUR RAILWAY MONGO CONNECTION URL
const RAILWAY_URI = "mongodb://mongo:FUGTZDmhoqrsvkJDpJwAPcGtbzCkCxAT@sakura.proxy.rlwy.net:54483"; 
const LOCAL_URI = "mongodb://127.0.0.1:27017";

const databasesToMigrate = [
  { db: 'crm_auth_db', collections: ['users', 'roles'] },
  { db: 'crm_customer_db', collections: ['customers', 'leads'] },
  { db: 'crm_sales_db', collections: ['opportunities', 'quotes', 'orders'] },
  { db: 'crm_billing_db', collections: ['invoices', 'payments'] },
  { db: 'crm_inventory_db', collections: ['products', 'stock', 'suppliers'] },
  { db: 'crm_hr_db', collections: ['employees', 'attendance', 'payroll'] }
];

async function migrate() {
  console.log("🚀 Starting Data Migration to Railway...");
  
  const localClient = await MongoClient.connect(LOCAL_URI);
  const railwayClient = await MongoClient.connect(RAILWAY_URI);
  const railwayDb = railwayClient.db(); // Uses the default Railway database

  for (const { db, collections } of databasesToMigrate) {
    const localDb = localClient.db(db);
    
    for (const collectionName of collections) {
      const localCollection = localDb.collection(collectionName);
      const docs = await localCollection.find({}).toArray();
      
      if (docs.length > 0) {
        console.log(`Copying ${docs.length} records from ${db}.${collectionName}...`);
        const railwayCollection = railwayDb.collection(collectionName);
        
        // Clear old remote data in that collection just in case
        await railwayCollection.deleteMany({});
        
        // Insert all local data to remote
        await railwayCollection.insertMany(docs);
        console.log(`✅ Successfully migrated ${collectionName}`);
      }
    }
  }

  console.log("🎉 All local data has been successfully pushed to the live website!");
  await localClient.close();
  await railwayClient.close();
}

migrate().catch(console.error);
