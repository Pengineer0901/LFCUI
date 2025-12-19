import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const userSchema = new mongoose.Schema({
  email: String,
  name: String,
  role: String,
  isActive: Boolean
}, { timestamps: true });

async function checkUsers() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/leadership-systems';
    await mongoose.connect(MONGODB_URI);
    
    const User = mongoose.model('User', userSchema);
    const users = await User.find({}, 'email name role isActive').lean();
    
    if (users.length === 0) {
      console.log('\nNo users found in database.');
      console.log('You need to create an admin user first.\n');
    } else {
      console.log('\n=== Existing Users ===\n');
      users.forEach((user, i) => {
        console.log(`${i + 1}. Email: ${user.email}`);
        console.log(`   Name: ${user.name || 'N/A'}`);
        console.log(`   Role: ${user.role}`);
        console.log(`   Can Login: ${user.isActive ? 'Yes' : 'No'}`);
        console.log('');
      });
    }
    
    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

checkUsers();
