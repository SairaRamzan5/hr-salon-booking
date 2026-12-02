require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Service = require('./models/Service');
const Booking = require('./models/Booking');

const services = [
  { name: "Women's Haircut & Style", category: 'Hair', price: 2500, duration: 60, description: 'Wash, precision cut and blow-dry.' },
  { name: "Men's Haircut", category: 'Hair', price: 1200, duration: 30, description: 'Classic or modern cut with finish.' },
  { name: 'Hair Colour (Full)', category: 'Hair', price: 7500, duration: 120, description: 'Full colour with premium products.' },
  { name: 'Keratin Treatment', category: 'Hair', price: 12000, duration: 150, description: 'Smoothing treatment for frizz-free hair.' },
  { name: 'Classic Facial', category: 'Skin', price: 3500, duration: 60, description: 'Deep cleanse, exfoliation and mask.' },
  { name: 'Deep Cleansing Facial', category: 'Skin', price: 4500, duration: 75, description: 'Extraction and hydration facial.' },
  { name: 'Manicure', category: 'Nails', price: 1500, duration: 45, description: 'Shape, cuticle care and polish.' },
  { name: 'Pedicure', category: 'Nails', price: 2000, duration: 60, description: 'Soak, scrub, massage and polish.' },
  { name: 'Party Makeup', category: 'Makeup', price: 6000, duration: 90, description: 'Full-face makeup for any occasion.' },
  { name: 'Bridal Makeup', category: 'Bridal', price: 25000, duration: 180, description: 'Complete bridal look with trial consult.' },
  { name: 'Relaxing Body Massage', category: 'Spa', price: 5000, duration: 60, description: 'Full-body relaxation massage.' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany({}), Service.deleteMany({}), Booking.deleteMany({})]);

  await Service.insertMany(services);
  await User.create({
    name: 'Salon Admin',
    email: 'admin@salon.com',
    password: 'admin123',
    role: 'admin',
  });
  await User.create({
    name: 'Demo Customer',
    email: 'customer@salon.com',
    password: 'customer123',
  });

  console.log('Seeded services + users');
  console.log('Admin:    admin@salon.com / admin123');
  console.log('Customer: customer@salon.com / customer123');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
