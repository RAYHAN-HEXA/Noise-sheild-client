// Fake data generator for ZoneShield
// Run this in browser console or import and call from a component

const categories = [
  { name: 'Traffic Noise', server: 'traffic' },
  { name: 'Construction Noise', server: 'construction' },
  { name: 'Industrial Noise', server: 'industrial' },
  { name: 'Public Event / Loudspeaker Noise', server: 'entertainment' },
  { name: 'Generator Noise', server: 'other' },
  { name: 'Other', server: 'other' }
];

const severities = ['Low', 'Moderate', 'High', 'Critical'];

const zoneTypes = [
  { name: 'Residential Area', server: 'residential' },
  { name: 'Commercial Area', server: 'commercial' },
  { name: 'Industrial Zone', server: 'industrial' },
  { name: 'Mixed Zone', server: 'mixed' }
];

const locations = [
  { address: 'Dhanmondi, Dhaka', lat: 23.7442, lng: 90.3770 },
  { address: 'Gulshan, Dhaka', lat: 23.7937, lng: 90.4024 },
  { address: 'Banani, Dhaka', lat: 23.7924, lng: 90.4086 },
  { address: 'Uttara, Dhaka', lat: 23.8733, lng: 90.4005 },
  { address: 'Mirpur, Dhaka', lat: 23.8025, lng: 90.3815 },
  { address: 'Paltan, Dhaka', lat: 23.7289, lng: 90.4105 },
  { address: 'Motijheel, Dhaka', lat: 23.7317, lng: 90.4144 },
  { address: 'Mohakhali, Dhaka', lat: 23.7737, lng: 90.3986 },
  { address: 'Bashundhara, Dhaka', lat: 23.8120, lng: 90.4237 },
  { address: 'Wari, Dhaka', lat: 23.7147, lng: 90.4119 },
  { address: 'Old Dhaka', lat: 23.7157, lng: 90.4086 },
  { address: 'Dhanmondi Lake, Dhaka', lat: 23.7466, lng: 90.3768 },
  { address: 'Rampura, Dhaka', lat: 23.7574, lng: 90.4243 },
  { address: 'Badda, Dhaka', lat: 23.7647, lng: 90.4255 },
  { address: 'Khilgaon, Dhaka', lat: 23.7561, lng: 90.4318 }
];

const titles = [
  'Loud construction noise from nearby building',
  'Heavy traffic causing noise pollution',
  'Industrial machinery noise throughout the day',
  'Loud music from event/venue',
  'Generator running continuously',
  'Street vendors using loud speakers',
  'Noise from mosque loudspeaker',
  'Construction drilling at early hours',
  'Heavy honking from traffic jam',
  'Industrial compressor noise',
  'Loud wedding music late at night',
  'Street market noise',
  'Construction equipment noise',
  'Traffic noise from highway',
  'Factory siren and machinery noise'
];

const descriptions = [
  'Persistent noise making it difficult to work and sleep. The noise levels are unacceptable for a residential area.',
  'Loud noise starting early morning and continuing late into the night. Affects daily life significantly.',
  'Construction activities causing excessive noise. Workers using heavy machinery without any noise control measures.',
  'Traffic noise from continuous honking and engine sounds. Peak hours are unbearable.',
  'Industrial noise from nearby factory affecting the entire neighborhood. No action taken despite complaints.',
  'Loud music and announcements from public event disrupting the peace. Bass vibrations felt in buildings.',
  'Generator running 24/7 causing noise pollution. No soundproofing measures in place.',
  'Street vendors using loudspeakers for advertising. Creates constant noise throughout the day.',
  'Mosque loudspeaker volume too high. Calls to prayer amplified excessively for the area.',
  'Heavy construction drilling and hammering. Work starts before permitted hours.'
];

const imageCategories = {
  'Traffic Noise': 'https://images.unsplash.com/photo-1557925722-d4080bff3894?w=800&q=80',
  'Construction Noise': 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80',
  'Industrial Noise': 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&q=80',
  'Public Event / Loudspeaker Noise': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80',
  'Generator Noise': 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800&q=80',
  'Other': 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80'
];

const categoryMap = {
  'Traffic Noise': 'traffic',
  'Construction Noise': 'construction',
  'Industrial Noise': 'industrial',
  'Public Event / Loudspeaker Noise': 'entertainment',
  'Generator Noise': 'other',
  'Other': 'other'
};

const severityMap = {
  'Low': 'low',
  'Moderate': 'medium',
  'High': 'high',
  'Critical': 'critical'
};

const zoneTypeMap = {
  'Residential Area': 'residential',
  'Commercial Area': 'commercial',
  'Industrial Zone': 'industrial',
  'Mixed Zone': 'mixed'
};

function getRandomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getRandomDecibel(severity) {
  switch (severity) {
    case 'Low': return Math.floor(Math.random() * 20) + 45; // 45-65
    case 'Moderate': return Math.floor(Math.random() * 20) + 65; // 65-85
    case 'High': return Math.floor(Math.random() * 15) + 85; // 85-100
    case 'Critical': return Math.floor(Math.random() * 20) + 100; // 100-120
    default: return Math.floor(Math.random() * 40) + 50;
  }
}

function generateFakeReport() {
  const category = getRandomItem(categories);
  const severity = getRandomItem(severities);
  const zoneType = getRandomItem(zoneTypes);
  const location = getRandomItem(locations);
  const title = getRandomItem(titles);
  const description = getRandomItem(descriptions);

  // Generate date within last 30 days
  const daysAgo = Math.floor(Math.random() * 30);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return {
    title,
    description,
    category: category.server,
    severity: severityMap[severity],
    zoneType: zoneType.server,
    address: location.address,
    lat: location.lat + (Math.random() - 0.5) * 0.01, // Add slight variation
    lng: location.lng + (Math.random() - 0.5) * 0.01,
    image: imageCategories[category.name],
    decibelLevel: getRandomDecibel(severity),
    createdAt: date.toISOString()
  };
}

// Generate multiple fake reports
export function generateFakeReports(count = 10) {
  const reports = [];
  for (let i = 0; i < count; i++) {
    reports.push(generateFakeReport());
  }
  return reports;
}

// For use in browser console - paste this entire function
export const fakeDataScript = `
// Paste this in browser console after logging in
async function addFakeReports(count) {
  const token = localStorage.getItem('zoneshield_token');

  const reports = [];
  for (let i = 0; i < count; i++) {
    const category = ${JSON.stringify(categories)}[Math.floor(Math.random() * ${categories.length})];
    const severity = ${JSON.stringify(severities)}[Math.floor(Math.random() * ${severities.length})];
    const zoneType = ${JSON.stringify(zoneTypes)}[Math.floor(Math.random() * ${zoneTypes.length})];
    const location = ${JSON.stringify(locations)}[Math.floor(Math.random() * ${locations.length})];
    const title = ${JSON.stringify(titles)}[Math.floor(Math.random() * ${titles.length})];
    const description = ${JSON.stringify(descriptions)}[Math.floor(Math.random() * ${descriptions.length})];

    const decibelMap = { 'Low': [45,65], 'Moderate': [65,85], 'High': [85,100], 'Critical': [100,120] };
    const [min, max] = decibelMap[severity];
    const decibelLevel = Math.floor(Math.random() * (max - min)) + min;

    const report = {
      title,
      description,
      category: category.server,
      severity: severity.toLowerCase() === 'moderate' ? 'medium' : severity.toLowerCase(),
      zoneType: zoneType.server,
      address: location.address,
      lat: location.lat + (Math.random() - 0.5) * 0.01,
      lng: location.lng + (Math.random() - 0.5) * 0.01,
      image: \`\${category.name.includes('Traffic') ? 'https://images.unsplash.com/photo-1557925722-d4080bff3894?w=800&q=80' :
              category.name.includes('Construction') ? 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=80' :
              category.name.includes('Industrial') ? 'https://images.unsplash.com/photo-1565043666747-69f6646db940?w=800&q=80' : 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800&q=80'}\`,
      decibelLevel
    };

    try {
      const response = await fetch('https://server-rho-khaki.vercel.app/api/reports', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': \`Bearer \${token}\`
        },
        body: JSON.stringify(report)
      });

      if (response.ok) {
        reports.push(await response.json());
        console.log(\`Report \${i+1}/\${count} added successfully\`);
      } else {
        console.error(\`Failed to add report \${i+1}:\`, await response.json());
      }
    } catch (error) {
      console.error(\`Error adding report \${i+1}:\`, error);
    }
  }

  console.log(\`\${reports.length} reports added successfully!\`);
  return reports;
}

// Add 10 fake reports
addFakeReports(10);
`;
