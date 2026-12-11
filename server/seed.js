require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Service = require('./models/Service');
const Booking = require('./models/Booking');

const services = [
  { name: "Women's Haircut & Style", category: 'Hair', price: 2500, duration: 60, description: 'Personalised consultation, precision cut, wash and polished blow-dry.' },
  { name: "Men's Haircut & Beard Trim", category: 'Hair', price: 1500, duration: 45, description: 'Classic or modern haircut with beard shaping and finishing.' },
  { name: 'Hair Colour - Full', category: 'Hair', price: 7500, duration: 120, description: 'Full head permanent or semi-permanent colour using premium products.' },
  { name: 'Highlights & Balayage', category: 'Hair', price: 9000, duration: 150, description: 'Dimensional highlights or hand-painted balayage tailored to you.' },
  { name: 'Keratin Smoothening', category: 'Hair', price: 12000, duration: 150, description: 'Frizz-control smoothing treatment for softer, manageable hair.' },

  { name: 'Classic Glow Facial', category: 'Skin', price: 3500, duration: 60, description: 'Deep cleanse, gentle exfoliation, facial massage and hydrating mask.' },
  { name: 'Deep Cleansing Facial', category: 'Skin', price: 4500, duration: 75, description: 'Skin analysis, steam, extraction and hydration for congested skin.' },
  { name: 'Anti-Aging Facial', category: 'Skin', price: 6500, duration: 90, description: 'Collagen-focused facial with firming massage and intensive treatment mask.' },
  { name: 'Brightening Polisher', category: 'Skin', price: 5000, duration: 75, description: 'Targeted exfoliation and brightening serum for a fresh, even-looking glow.' },

  { name: 'Classic Manicure', category: 'Nails', price: 1500, duration: 45, description: 'Nail shaping, cuticle care, hand massage and classic polish.' },
  { name: 'Luxury Pedicure', category: 'Nails', price: 2200, duration: 60, description: 'Soak, exfoliation, nail care, soothing massage and polish.' },
  { name: 'Gel Polish Manicure', category: 'Nails', price: 2800, duration: 60, description: 'Long-lasting gel colour with nail preparation and cuticle finish.' },
  { name: 'Gel Polish Pedicure', category: 'Nails', price: 3500, duration: 75, description: 'Complete pedicure with durable gel polish and foot massage.' },

  { name: 'Soft Glam Makeup', category: 'Makeup', price: 5000, duration: 75, description: 'Elegant everyday or event makeup with a polished, natural finish.' },
  { name: 'Party Makeup', category: 'Makeup', price: 7000, duration: 90, description: 'Full-face occasion makeup customised to your outfit and style.' },
  { name: 'Evening Makeup', category: 'Makeup', price: 8500, duration: 105, description: 'Camera-ready evening makeup with long-wear base and statement eyes.' },
  { name: 'Eyebrow Shaping & Tint', category: 'Makeup', price: 1800, duration: 30, description: 'Brows shaped and tinted to frame your features naturally.' },

  { name: 'Relaxing Full-Body Massage', category: 'Spa', price: 5000, duration: 60, description: 'Slow, soothing massage to ease tension and encourage relaxation.' },
  { name: 'Aromatherapy Massage', category: 'Spa', price: 6500, duration: 75, description: 'Relaxing massage with essential oils selected for your preferred mood.' },
  { name: 'Hot Stone Massage', category: 'Spa', price: 8000, duration: 90, description: 'Warm stones and rhythmic massage to release deep muscle tension.' },
  { name: 'Express Head & Shoulder Massage', category: 'Spa', price: 2800, duration: 30, description: 'Targeted massage for neck, shoulders and scalp tension.' },

  { name: 'Bridal Makeup', category: 'Bridal', price: 25000, duration: 180, description: 'Complete bridal makeup look with lashes and a pre-event consultation.' },
  { name: 'Bridal Trial Session', category: 'Bridal', price: 8000, duration: 120, description: 'A preview session to refine your bridal look before the celebration.' },
  { name: 'Bridal Hair Styling', category: 'Bridal', price: 10000, duration: 120, description: 'Elegant hair styling customised for your veil, jewellery and dress.' },
  { name: 'Valima / Reception Makeup', category: 'Bridal', price: 18000, duration: 150, description: 'Polished long-wear makeup designed for your reception or valima.' },

  { name: 'Threading', category: 'Other', price: 500, duration: 15, description: 'Precise shaping for brows or facial threading areas.' },
  { name: 'Henna Application', category: 'Other', price: 3000, duration: 90, description: 'Traditional hand or arm henna design applied with care.' },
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
