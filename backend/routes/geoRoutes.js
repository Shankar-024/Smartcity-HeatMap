const express = require('express');
const router = express.Router();

const NOMINATIM_UA = 'SmartCityPortal/3.0 (civic@smartcity.gov.in)';

// Reverse geocode: lat,lng → address details
router.get('/reverse', async (req, res) => {
  const { lat, lng } = req.query;
  if (!lat || !lng) return res.status(400).json({ success: false, message: 'lat and lng required' });

  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`;
    const r = await fetch(url, { headers: { 'User-Agent': NOMINATIM_UA } });
    const data = await r.json();
    if (data.error) return res.status(404).json({ success: false, message: data.error });

    const a = data.address || {};
    res.json({
      success: true,
      display: data.display_name,
      components: {
        road:     a.road || a.pedestrian || a.footway || a.path || '',
        suburb:   a.suburb || a.neighbourhood || a.quarter || '',
        city:     a.city || a.town || a.village || a.county || '',
        district: a.state_district || a.county || '',
        state:    a.state || '',
        pincode:  a.postcode || '',
        landmark: a.amenity || a.shop || a.tourism || a.leisure || a.historic || '',
        country:  a.country || '',
      },
    });
  } catch (e) {
    res.status(503).json({ success: false, message: 'Geocoding service unavailable. Please fill address manually.' });
  }
});

// Pincode → coordinates + address
router.get('/pincode', async (req, res) => {
  const { code } = req.query;
  if (!code || !/^\d{6}$/.test(code.trim()))
    return res.status(400).json({ success: false, message: 'Please provide a valid 6-digit Indian pincode' });

  try {
    const url = `https://nominatim.openstreetmap.org/search?postalcode=${code}&country=India&format=jsonv2&addressdetails=1&limit=1`;
    const r = await fetch(url, { headers: { 'User-Agent': NOMINATIM_UA } });
    const data = await r.json();

    if (!data.length)
      return res.status(404).json({ success: false, message: `Pincode ${code} not found. Please verify and try again.` });

    const result = data[0];
    const a = result.address || {};
    res.json({
      success: true,
      lat: parseFloat(result.lat),
      lng: parseFloat(result.lon),
      display: result.display_name,
      city:     a.city || a.town || a.village || '',
      district: a.state_district || a.county || '',
      state:    a.state || '',
    });
  } catch (e) {
    res.status(503).json({ success: false, message: 'Pincode lookup service unavailable. Please enter location manually.' });
  }
});

module.exports = router;
