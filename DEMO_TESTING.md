# ZoneShield Demo Testing Guide

## 🔐 Test Account Credentials

The demo dataset includes a dedicated test account for comprehensive testing:

### Firebase Authentication

- **Email:** `testA@gmail.com`
- **Password:** `Family2026`
- **Display Name:** Test User A
- **Role:** User

This account has been pre-populated with extensive demo data for testing all features.

## 📊 Demo Data Summary

### Database Statistics

- **Total Users:** 17 (including 10 demo users)
- **Total Noise Reports:** 75+
- **Total Noise Measurements:** 120+
- **Map-ready Reports:** 75+ (all with valid coordinates)

### Test User Data

- **Owned Reports:** 20+ reports
- **Measurements:** 35+ measurements
- **Categories:** All 7 categories represented
- **Severity Levels:** All levels (low, medium, high, critical)
- **Status Types:** All statuses (pending, investigated, resolved)
- **Locations:** Multiple cities across Bangladesh

## 🎯 Available Testing Features

### ✅ Authentication & Authorization
- Firebase login with `testA@gmail.com`
- JWT token exchange and validation
- Protected route access
- User profile management

### ✅ Reports Management
- **View All Reports:** Browse 75+ noise reports
- **My Reports:** Access 20+ owned reports
- **Report Details:** View detailed information
- **Create Reports:** Add new noise reports
- **Update Reports:** Edit own reports
- **Delete Reports:** Remove own reports
- **Search:** Search by title, location, category

### ✅ Filtering & Sorting
- **By Category:** Traffic, Construction, Industrial, Entertainment, Commercial, Residential, Other
- **By Severity:** Low, Medium, High, Critical
- **By Status:** Pending, Investigated, Resolved
- **By Zone Type:** Residential, Commercial, Industrial, Mixed, Institutional
- **By Location:** Khulna, Dhaka, Chattogram, Rajshahi, Sylhet, Barishal, Rangpur, Cumilla, Gazipur, Narayanganj

### ✅ Measurements
- **View Measurements:** See community measurements for reports
- **Add Measurements:** Contribute noise level readings
- **Measurement Stats:** View average, min, max, risk level
- **My Measurements:** Track personal contributions

### ✅ Map Visualization
- **75+ Map Markers:** All reports with valid coordinates
- **Location Filtering:** Filter by area
- **Category Markers:** Color-coded by severity
- **Interactive Popup:** View report details

### ✅ Statistics Dashboard
- **Platform Stats:** Total reports, users, measurements
- **Category Breakdown:** Distribution by noise type
- **Severity Analysis:** Risk level distribution
- **Zone Analysis:** Affected area types
- **Status Tracking:** Resolution progress

### ✅ User Activity
- **My Noise Log:** Personal activity history
- **Report Contributions:** All owned reports
- **Measurement Contributions:** All added measurements
- **Statistics:** Personal impact metrics

## 🚀 Running the Seed Script

### Initial Setup

```bash
cd server
npm run seed
```

### Reset Data (Development Only)

```bash
npm run seed:reset
```

⚠️ **WARNING:** The `--reset` flag will clear all existing demo data and recreate it.

## 📱 Demo Data Distribution

### Noise Categories (Realistic Distribution)

- **Traffic Noise:** 35% (Heavy traffic, honking, vehicles)
- **Construction Noise:** 25% (Pile driving, machinery, drilling)
- **Industrial Noise:** 20% (Factory, generator, equipment)
- **Entertainment/Public Event:** 12% (Loudspeakers, events, music)
- **Commercial:** 4% (Market, mall, restaurant)
- **Residential:** 3% (Home renovation, neighborhood)
- **Other:** 1% (Unidentified sources)

### Severity Levels (Decibel-correlated)

- **Low (40-55 dB):** 20% - Minor disturbance
- **Medium (56-70 dB):** 35% - Moderate noise
- **High (71-85 dB):** 30% - Significant impact
- **Critical (86+ dB):** 15% - Health hazard

### Status Distribution

- **Pending:** 40% - Awaiting investigation
- **Investigated:** 30% - Under review
- **Resolved:** 30% - Issue addressed

### Geographic Distribution

**Major Cities with Multiple Areas:**
- **Khulna:** Sonadanga, Shibbari, Boyra, Nirala, KDA Avenue
- **Dhaka:** Mirpur, Dhanmondi, Uttara, Motijheel, Gulshan
- **Chattogram:** Agrabad, GEC Circle, Halishahar, Nasirabad
- **Rajshahi:** Saheb Bazar, Uttara, Rail Gate
- **Sylhet:** Zindabazar, Akhalia, Ambarkhana

### Time Periods

Reports are distributed across realistic time periods:
- **Morning:** Construction, early traffic
- **Afternoon:** Peak traffic, industrial activity
- **Evening:** Commercial, traffic, entertainment
- **Night:** Entertainment, disturbances

## 🔍 Testing Scenarios

### Scenario 1: Report Discovery
1. Login as `testA@gmail.com`
2. Browse "All Reports" page
3. Filter by different categories
4. Search for specific locations
5. View report details

### Scenario 2: Personal Dashboard
1. Go to "My Reports" page
2. View 20+ owned reports
3. Try updating a report
4. Try deleting a report
5. Verify ownership restrictions

### Scenario 3: Measurements
1. Open any report details
2. View existing measurements
3. Add a new measurement
4. Check updated statistics
5. View "My Noise Log"

### Scenario 4: Map Testing
1. Navigate to "Noise Map"
2. Verify 75+ markers appear
3. Filter by category/severity
4. Click markers for details
5. Test location-based filtering

### Scenario 5: Statistics
1. View platform statistics
2. Check category breakdowns
3. Verify severity distribution
4. Review status tracking
5. Examine zone type analysis

### Scenario 6: Filtering
1. Test all category filters
2. Test all severity filters
3. Test all status filters
4. Test all zone type filters
5. Combine multiple filters

### Scenario 7: Search
1. Search by title keywords
2. Search by location names
3. Search by category terms
4. Verify search results

### Scenario 8: Authorization
1. Try editing other users' reports (should fail)
2. Try deleting other users' reports (should fail)
3. Verify only own reports are editable
4. Check JWT token validation

## 🔧 Technical Details

### MongoDB Collections

**Users Collection:**
```javascript
{
  uid: String,          // Firebase UID
  email: String,        // User email
  displayName: String,  // Display name
  photoURL: String,     // Profile picture URL
  role: String          // 'user' or 'admin'
}
```

**Reports Collection:**
```javascript
{
  title: String,
  description: String,
  category: String,
  severity: String,
  location: {
    address: String,
    coordinates: { lat: Number, lng: Number }
  },
  image: String,
  zoneType: String,
  status: String,
  riskLevel: String,
  decibels: Number,
  createdBy: ObjectId (ref: User),
  createdAt: Date,
  updatedAt: Date
}
```

**Measurements Collection:**
```javascript
{
  reportId: ObjectId (ref: Report),
  decibels: Number,
  note: String,
  measuredBy: ObjectId (ref: User),
  riskLevel: String,
  measuredAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

### Image Resources

Demo uses stable Unsplash images representing:
- Traffic scenes
- Construction sites
- Industrial facilities
- Public events
- Commercial areas
- Residential neighborhoods

## 🐛 Known Limitations

1. **Firebase Admin:** If Firebase credentials aren't configured, Firebase users won't be created programmatically. You'll need to create `testA@gmail.com` manually in Firebase Console.

2. **Email Case Sensitivity:** MongoDB stores emails as lowercase. The test account appears as `testa@gmail.com` in the database.

3. **Data Persistence:** Running `npm run seed` multiple times will add more data. Use `npm run seed:reset` to start fresh.

## 📞 Support

If you encounter issues:

1. **MongoDB Connection:** Verify `MONGODB_URI` in `.env`
2. **Firebase Setup:** Check Firebase credentials in `.env`
3. **Seed Errors:** Check console output for specific error messages
4. **Data Issues:** Verify collections aren't manually corrupted

## 🎉 Ready to Test!

After running the seed script, you can immediately:

1. ✅ Login with `testA@gmail.com` / `Family2026`
2. ✅ Browse 75+ realistic noise reports
3. ✅ Test all filtering options
4. ✅ View map with 75+ markers
5. ✅ Add measurements to reports
6. ✅ Update/delete own reports
7. ✅ View comprehensive statistics
8. ✅ Test authorization restrictions

The demo dataset is designed to make the ZoneShield application look and feel like a production environmental monitoring platform!
