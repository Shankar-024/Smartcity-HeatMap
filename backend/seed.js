const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Complaint = require('./models/Complaint');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Complaint.deleteMany({});

  const admin = await User.create({
    name: 'Kumar Swami',
    email: 'admin@smartcity.gov.in',
    phone: '9845012345',
    password: 'Admin@123',
    role: 'admin',
    department: 'Roads & Infrastructure',
    employeeId: 'BBMP-001',
  });

  const admin2 = await User.create({
    name: 'Priya Chandran',
    email: 'priya.admin@smartcity.gov.in',
    phone: '9845098765',
    password: 'Admin@123',
    role: 'admin',
    department: 'Water & Sanitation',
    employeeId: 'BWSSB-002',
  });

  const user1 = await User.create({
    name: 'Ravi Sharma',
    email: 'ravi@gmail.com',
    phone: '9876543210',
    password: 'Citizen@123',
    role: 'user',
  });

  const user2 = await User.create({
    name: 'Anitha Nair',
    email: 'anitha@gmail.com',
    phone: '9876501234',
    password: 'Citizen@123',
    role: 'user',
  });

  const complaints = [
    {
      title: 'Deep Pothole On MG Road Causing Accidents Near Brigade Junction',
      description: 'There is a very deep pothole on MG Road near Brigade Junction that has caused multiple accidents in the past week. Motorcycles and scooters are especially at risk. Immediate repair required before more injuries occur.',
      category: 'Roads & Potholes', priority: 'Critical', status: 'Pending',
      location: { type: 'Point', coordinates: [77.6113, 12.9716], address: 'MG Road, Near Brigade Junction', landmark: 'Brigade Junction Signal', pincode: '560001', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user1._id,
    },
    {
      title: 'No Water Supply In Koramangala 5th Block For Last 3 Days',
      description: 'Our entire 5th Block in Koramangala has had no water supply for 3 consecutive days. BWSSB helpline is not responding. Residents including elderly people are severely inconvenienced and forced to buy water.',
      category: 'Water Supply', priority: 'High', status: 'In Progress',
      location: { type: 'Point', coordinates: [77.6199, 12.9352], address: '5th Block, Koramangala', landmark: 'Near Jyoti Nivas College', pincode: '560095', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user2._id,
    },
    {
      title: 'Garbage Not Collected On Indiranagar 100 Feet Road For A Week',
      description: 'BBMP garbage collection truck has not visited 100 Feet Road, Indiranagar for over a week. Garbage bins are overflowing. Stray dogs and cattle are scattering waste on the road. Serious health hazard for residents.',
      category: 'Garbage & Sanitation', priority: 'High', status: 'Resolved',
      location: { type: 'Point', coordinates: [77.6412, 12.9784], address: '100 Feet Road, Indiranagar', landmark: 'Near Defence Colony Bus Stop', pincode: '560038', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user1._id,
    },
    {
      title: 'Sewage Overflow On Jayanagar 4th Block Main Road',
      description: 'Sewage water is overflowing from a broken manhole onto the main road in Jayanagar 4th Block. The stench is unbearable and residents cannot walk or drive through. Multiple calls to BBMP have been ignored.',
      category: 'Drainage & Sewage', priority: 'Critical', status: 'In Progress',
      location: { type: 'Point', coordinates: [77.5855, 12.9308], address: '4th Block, Jayanagar', landmark: 'Near Jayanagar Shopping Complex', pincode: '560011', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user2._id,
    },
    {
      title: 'Street Lights Not Working On HSR Layout Sector 4 For 2 Weeks',
      description: 'More than 8 street lights on Sector 4 main road have not been working for 2 weeks. The road is completely dark after 7 PM. There have been reports of chain snatching incidents due to the darkness. Very unsafe.',
      category: 'Electricity', priority: 'Medium', status: 'Pending',
      location: { type: 'Point', coordinates: [77.6485, 12.9116], address: 'Sector 4, HSR Layout', landmark: 'Near HSR Club Road', pincode: '560102', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user1._id,
    },
    {
      title: 'Loud Music From Bar Disturbing Residents In Whitefield Past Midnight',
      description: 'A bar/pub near Phoenix Marketcity Whitefield is playing extremely loud music past 1 AM on weekdays. Families with children and elderly residents cannot sleep. Multiple verbal complaints to management have been ignored.',
      category: 'Noise Pollution', priority: 'Medium', status: 'Rejected',
      location: { type: 'Point', coordinates: [77.7480, 12.9975], address: 'Whitefield Main Road', landmark: 'Near Phoenix Marketcity Mall', pincode: '560066', city: 'Bengaluru', district: 'Bengaluru Urban', state: 'Karnataka' },
      user: user2._id,
    },
  ];

  for (const c of complaints) {
    const updater = c.status === 'Resolved' || c.status === 'Rejected' ? admin._id : c.status === 'In Progress' ? admin2._id : c.user;
    const statusHistory = [{ status: 'Pending', updatedBy: c.user, comment: 'Complaint submitted by citizen', timestamp: new Date(Date.now() - 7 * 86400000) }];
    if (c.status !== 'Pending') {
      statusHistory.push({ status: c.status, updatedBy: updater, comment: `Status updated to ${c.status} by admin.`, timestamp: new Date() });
    }
    const complaint = await Complaint.create({
      ...c,
      statusHistory,
      adminComment: c.status === 'Resolved' ? 'Issue has been inspected and repaired. Area cleared and road restored.' : c.status === 'Rejected' ? 'After inspection, the reported issue falls outside BBMP jurisdiction. Contact concerned authority.' : undefined,
      resolvedAt: c.status === 'Resolved' ? new Date() : undefined,
    });
    console.log('✅', complaint.title.substring(0, 55) + '...');
  }

  console.log('\n🎉 Seed complete!\n');
  console.log('ADMIN ACCOUNTS:');
  console.log('  admin@smartcity.gov.in  / Admin@123');
  console.log('  priya.admin@smartcity.gov.in / Admin@123');
  console.log('\nCITIZEN ACCOUNTS:');
  console.log('  ravi@gmail.com   / Citizen@123');
  console.log('  anitha@gmail.com / Citizen@123');
  console.log('\nADMIN INVITE CODE:', process.env.ADMIN_INVITE_CODE || 'ADMIN2024');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
