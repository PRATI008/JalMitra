// Live location + nearest supplier helpers
const KEY = "jalmitraLocation";

// Approximate centre of each area, used when a supplier has no lat/lng saved
const AREAS = {
  "aliganj": [26.8893, 80.9427],
  "gomti nagar": [26.8496, 81.009],
  "hazratganj": [26.8467, 80.9462],
  "indira nagar": [26.8783, 80.999],
  "mahanagar": [26.876, 80.956],
  "jankipuram": [26.92, 80.942],
};

export const getSavedLocation = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
};

const getPosition = (options) =>
  new Promise((resolve, reject) => navigator.geolocation.getCurrentPosition(resolve, reject, options));

// Fetches GPS position, turns it into an address and saves it as the delivery location
export const detectLocation = async () => {
  if (!navigator.geolocation) throw new Error("Location is not supported on this device.");

  let position;
  try {
    position = await getPosition({ enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
  } catch (err) {
    if (err.code === 1) throw new Error("Please allow location permission and try again.");
    // GPS is often slow indoors, so retry with network location
    try {
      position = await getPosition({ enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 });
    } catch {
      throw new Error("Could not get your location. Please turn on GPS.");
    }
  }

  const { latitude: lat, longitude: lng } = position.coords;
  let area = "Current Location";
  let address = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;

  try {
    const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    const a = data.address || {};
    area = [a.suburb || a.neighbourhood || a.city_district, a.city || a.town || a.village]
      .filter(Boolean)
      .join(", ") || area;
    address = data.display_name || address;
  } catch {
    // Address lookup failed: coordinates are still usable
  }

  const location = { lat, lng, area, address, coords: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
  localStorage.setItem(KEY, JSON.stringify(location));

  try {
    const user = JSON.parse(localStorage.getItem("jalmitraUser") || "{}");
    localStorage.setItem("jalmitraUser", JSON.stringify({
      ...user,
      location: area,
      address,
      currentLocation: address,
      coords: location.coords,
    }));
  } catch {
    // ignore corrupted saved user
  }

  return location;
};

const toRad = (deg) => (deg * Math.PI) / 180;

const distanceKm = (lat1, lng1, lat2, lng2) => {
  const a =
    Math.sin(toRad(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
};

export const sortByNearest = (suppliers, user) =>
  suppliers
    .map((s) => {
      const area = Object.keys(AREAS).find((name) => (s.location || "").toLowerCase().includes(name));
      const point = s.lat && s.lng ? [s.lat, s.lng] : AREAS[area];
      if (!point) return { ...s, km: Infinity };
      const km = distanceKm(user.lat, user.lng, point[0], point[1]);
      return { ...s, km, distance: `${km.toFixed(1)} km` };
    })
    .sort((a, b) => a.km - b.km);
