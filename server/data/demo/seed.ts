import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import User from '../../src/models/User';
import Technician from '../../src/models/Technician';
import Equipment from '../../src/models/Equipment';
import Complaint from '../../src/models/Complaint';
import OutageEvent from '../../src/models/OutageEvent';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bijlisathi';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB Connected for Seeding');
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
    process.exit(1);
  }
};

export const seedDatabase = async (isConnected = false) => {
  if (!isConnected) {
    await connectDB();
  }

  console.log('Clearing existing data...');
  await User.deleteMany({});
  await Technician.deleteMany({});
  await Equipment.deleteMany({});
  await Complaint.deleteMany({});
  await OutageEvent.deleteMany({});

  const passwordHash = await bcrypt.hash('demo123', 10);

  console.log('Creating demo users...');
  
  // 1. Create Users
  const adminUser = await User.create({
    name: 'Admin User',
    email: 'admin@demo.com',
    passwordHash,
    role: 'ADMIN',
    phone: '9999999999'
  });

  const operatorUser = await User.create({
    name: 'KESCo Operator',
    email: 'operator@demo.com',
    passwordHash,
    role: 'OPERATOR',
    phone: '8888888888'
  });

  const citizenUser = await User.create({
    name: 'Citizen Demo',
    email: 'citizen@demo.com',
    passwordHash,
    role: 'CITIZEN',
    phone: '7777777777'
  });

  const techUser1 = await User.create({
    name: 'Ravi Kumar',
    email: 'technician@demo.com',
    passwordHash,
    role: 'TECHNICIAN',
    phone: '9876543210'
  });

  // Create 7 more technicians
  const techUsers = [];
  for (let i = 2; i <= 8; i++) {
    const techUser = await User.create({
      name: `Technician ${i}`,
      email: `tech${i}@demo.com`,
      passwordHash,
      role: 'TECHNICIAN',
      phone: `987654321${i}`
    });
    techUsers.push(techUser);
  }

  console.log('Creating demo technicians...');
  // 2. Create Technicians
  const mainTech = await Technician.create({
    technicianId: 'TECH-001',
    userId: techUser1._id,
    name: 'Ravi Kumar',
    phone: '9876543210',
    zone: 'Kalyanpur',
    circle: 'Kanpur West',
    skills: ['TRANSFORMER', 'HT_LINE', 'LT_LINE'],
    location: { type: 'Point', coordinates: [80.2872, 26.4950] }, // Kalyanpur area long, lat
    availability: 'AVAILABLE',
    completedTasks: 42,
    rating: 4.8
  });

  for (let i = 0; i < 7; i++) {
    const techUser = techUsers[i];
    if (!techUser) continue;
    await Technician.create({
      technicianId: `TECH-00${i + 2}`,
      userId: techUser._id,
      name: techUser.name,
      phone: techUser.phone,
      zone: ['Kalyanpur', 'Kakadeo', 'Swaroop Nagar'][i % 3] ?? 'Kalyanpur',
      circle: 'Kanpur West',
      skills: ['TRANSFORMER', 'HT_LINE', 'LT_LINE'],
      location: { type: 'Point', coordinates: [80.2800 + Math.random() * 0.02, 26.4900 + Math.random() * 0.02] },
      availability: i < 5 ? 'AVAILABLE' : 'ON_DUTY',
      completedTasks: 10 + i * 5,
      rating: 4.2 + (Math.random() * 0.7)
    });
  }

  console.log('Creating demo equipment...');
  // 3. Create Equipment
  for (let i = 1; i <= 20; i++) {
    const riskLevel = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'][Math.floor(Math.random() * 4)] ?? 'LOW';
    await Equipment.create({
      equipmentId: `TR-${100 + i}`,
      type: 'TRANSFORMER',
      zone: 'Kalyanpur',
      circle: 'Kanpur West',
      location: { type: 'Point', coordinates: [80.2850 + Math.random() * 0.01, 26.4950 + Math.random() * 0.01] },
      installationDate: new Date(Date.now() - Math.random() * 100000000000),
      lastMaintenance: new Date(Date.now() - Math.random() * 10000000000),
      outageCount: Math.floor(Math.random() * 10),
      complaintCount: Math.floor(Math.random() * 50),
      riskScore: Math.floor(Math.random() * 100),
      riskLevel: riskLevel as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL',
      status: 'ACTIVE'
    });
  }

  console.log('Creating demo outage event #BS1024...');
  // 4. Create Main Outage Event
  const outageEvent = await OutageEvent.create({
    eventId: 'BS-EVT-1024',
    title: 'Kalyanpur Sector 4 Outage',
    priority: 'HIGH',
    location: { type: 'Point', coordinates: [80.2875, 26.4955] },
    affectedArea: 'Kalyanpur Sector 4 and surrounding',
    complaintCount: 147,
    affectedCustomers: 2340,
    status: 'OPEN'
  });

  console.log('Creating complaints...');
  // 5. Create Complaints
  const complaints = [];
  for (let i = 1; i <= 100; i++) {
    complaints.push({
      complaintId: `BS-CMP-100${i}`,
      citizenId: citizenUser._id,
      category: 'Complete Power Outage',
      description: 'Power cut since 2 hours',
      priority: 'HIGH',
      status: 'CLUSTERED',
      location: {
        type: 'Point',
        coordinates: [80.2870 + (Math.random() - 0.5) * 0.005, 26.4950 + (Math.random() - 0.5) * 0.005] // Clustered around the event
      },
      address: `Kalyanpur House ${i}`,
      zone: 'Kalyanpur',
      clusterId: outageEvent._id
    });
  }

  // Add 50 random complaints not clustered
  for (let i = 101; i <= 150; i++) {
    complaints.push({
      complaintId: `BS-CMP-100${i}`,
      citizenId: citizenUser._id,
      category: ['Voltage Fluctuation', 'Sparking Equipment', 'Broken Electrical Line'][Math.floor(Math.random() * 3)],
      description: 'Issues with power line',
      priority: Math.random() > 0.8 ? 'CRITICAL' : 'NORMAL',
      status: 'SUBMITTED',
      location: {
        type: 'Point',
        coordinates: [80.2800 + Math.random() * 0.05, 26.4900 + Math.random() * 0.05]
      },
      address: `Random Address ${i}`,
      zone: 'Kanpur West'
    });
  }

  await Complaint.insertMany(complaints);

  console.log('Database seeding complete!');
};

if (require.main === module) {
  seedDatabase().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
