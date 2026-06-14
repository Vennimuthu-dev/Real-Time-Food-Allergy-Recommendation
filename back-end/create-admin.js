const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

async function createAdmin() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Admin credentials
    const adminEmail = 'admin@safeeats.com';
    const adminPassword = 'admin123';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log('⚠️  Admin account already exists!');
      console.log(`Email: ${existingAdmin.email}`);
      console.log(`Role: ${existingAdmin.role}`);
      mongoose.connection.close();
      return;
    }

    // Hash password
    console.log('🔐 Hashing password...');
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

    console.log('\n✅ ADMIN ACCOUNT CREATED SUCCESSFULLY!\n');
    console.log('📧 Email: admin@safeeats.com');
    console.log('🔑 Password: admin123');
    console.log('👤 Role: admin');
    console.log('✔️  Status: Active');
    console.log('\n💡 Next Steps:');
    console.log('1. Go to http://localhost:3000/admin/login');
    console.log('2. Enter your admin credentials');
    console.log('3. Access the Admin Dashboard');

    mongoose.connection.close();
  } catch (err) {
    console.error('❌ Error creating admin:', err.message);
    mongoose.connection.close();
    process.exit(1);
  }
}

createAdmin();
