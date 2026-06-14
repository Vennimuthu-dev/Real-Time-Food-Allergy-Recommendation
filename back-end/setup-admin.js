const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

async function setupAdmin() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB\n');

    // List all users first
    console.log('📋 Current users in database:');
    const allUsers = await User.find({}, 'name email role');
    if (allUsers.length === 0) {
      console.log('   (No users found)\n');
    } else {
      allUsers.forEach(u => console.log(`   - ${u.name} (${u.email}) - Role: ${u.role}`));
      console.log();
    }

    // Admin credentials
    const adminEmail = 'admin@safeeats.com';
    const adminPassword = 'admin123';

    // Check if admin exists
    console.log(`🔍 Checking if admin account exists...`);
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (existingAdmin) {
      console.log('✅ Admin account already exists!');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   Role: ${existingAdmin.role}`);
      console.log(`   Status: ${existingAdmin.isActive ? 'Active' : 'Inactive'}`);
    } else {
      console.log('❌ Admin account not found. Creating now...\n');
      
      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);

      // Create admin
      const admin = new User({
        name: 'SafeEats Administrator',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });

      await admin.save();
      console.log('✅ ADMIN ACCOUNT CREATED SUCCESSFULLY!\n');
    }

    console.log('═══════════════════════════════════════');
    console.log('🚀 LOGIN CREDENTIALS');
    console.log('═══════════════════════════════════════');
    console.log('📧 Email:    admin@safeeats.com');
    console.log('🔑 Password: admin123');
    console.log('═══════════════════════════════════════\n');

    console.log('💡 Next Steps:');
    console.log('1. Make sure MongoDB is running (mongod)');
    console.log('2. Start your backend: node index.js');
    console.log('3. Start your frontend: npm start (in front-side folder)');
    console.log('4. Go to: http://localhost:3000/admin/login');
    console.log('5. Enter your credentials above');

    mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.message.includes('connect')) {
      console.error('\n⚠️  MongoDB is not connected!');
      console.error('   Make sure MongoDB is running: mongod');
    }
    mongoose.connection.close();
    process.exit(1);
  }
}

setupAdmin();
