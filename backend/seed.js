require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Property = require('./models/Property');

const img = (id) => `https://images.unsplash.com/${id}?w=1000&q=70`;

const sample = [
  {
    title: '2BHK near Futala Lake',
    description: 'Bright flat on the 3rd floor with a lake-facing balcony. Lift and covered parking available.',
    location: 'Nagpur',
    address: 'Plot 14, Amravati Road, Nagpur 440010',
    rent: 14000, type: 'Apartment', bedrooms: 2, bathrooms: 2, area: 950,
    images: [img('photo-1502672260266-1c1ef2d93688'), img('photo-1484154218962-a197022b5858')],
    amenities: ['Parking', 'Lift', 'Power backup', 'Balcony']
  },
  {
    title: 'Independent house in Baner',
    description: 'Ground + 1 house with a small garden. Good for families, school and market within walking distance.',
    location: 'Pune',
    address: 'Lane 6, Baner Road, Pune 411045',
    rent: 32000, type: 'House', bedrooms: 3, bathrooms: 3, area: 1800,
    images: [img('photo-1568605114967-8130f3a36994'), img('photo-1570129477492-45c003edd2be')],
    amenities: ['Garden', 'Parking', 'Water purifier']
  },
  {
    title: 'Furnished studio, Andheri West',
    description: 'Compact studio with bed, wardrobe and kitchenette. 5 minutes from the metro station.',
    location: 'Mumbai',
    address: 'Lokhandwala Complex, Andheri West, Mumbai 400053',
    rent: 22000, type: 'Studio', bedrooms: 1, bathrooms: 1, area: 420,
    images: [img('photo-1522708323590-d24dbb6b0267'), img('photo-1493809842364-78817add7ffb')],
    amenities: ['Furnished', 'WiFi', 'Security']
  },
  {
    title: 'Villa with pool, Assagao',
    description: 'Quiet 4 bedroom villa surrounded by greenery. Private pool, caretaker on site.',
    location: 'Goa',
    address: 'Near St. Cajetan Church, Assagao, Goa 403507',
    rent: 85000, type: 'Villa', bedrooms: 4, bathrooms: 4, area: 3200,
    images: [img('photo-1613490493576-7fde63acd811'), img('photo-1600596542815-ffad4c1539a9')],
    amenities: ['Pool', 'Garden', 'Caretaker', 'Parking']
  },
  {
    title: '1BHK in Dharampeth',
    description: 'Neat 1BHK for working professionals. Semi furnished with fans, lights and kitchen platform.',
    location: 'Nagpur',
    address: 'West High Court Road, Dharampeth, Nagpur 440010',
    rent: 9000, type: 'Apartment', bedrooms: 1, bathrooms: 1, area: 600,
    images: [img('photo-1505691938895-1758d7feb511'), img('photo-1560448204-e02f11c3d0e2')],
    amenities: ['Semi furnished', 'Water 24x7']
  }
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const adminEmail = 'admin@rental.com';
    if (!(await User.findOne({ email: adminEmail }))) {
      await User.create({ name: 'Admin', email: adminEmail, password: 'admin123', role: 'admin' });
      console.log('Admin created -> admin@rental.com / admin123');
    } else {
      console.log('Admin already exists');
    }

    if ((await Property.countDocuments()) === 0) {
      await Property.insertMany(sample);
      console.log(`Added ${sample.length} sample properties`);
    } else {
      console.log('Properties already present, skipped');
    }
  } catch (err) {
    console.error(err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
