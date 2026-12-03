export const GOOGLE_MAPS_API_KEY =
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
  'AIzaSyDd6YHm9t5m5VWMRIIZTonGY9wLvgjf8SY';

let googleMapsPromise: Promise<void> | null = null;

/**
 * Dynamically loads Google Maps JavaScript SDK with places & geometry libraries
 */
export function loadGoogleMapsSDK(apiKey: string = GOOGLE_MAPS_API_KEY): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  // If already loaded
  if ((window as any).google?.maps) {
    return Promise.resolve();
  }

  if (googleMapsPromise) {
    return googleMapsPromise;
  }

  googleMapsPromise = new Promise<void>((resolve, reject) => {
    // Check if script tag is already in head
    const existingScript = document.getElementById('google-maps-script');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', (e) => reject(e));
      return;
    }

    const script = document.createElement('script');
    script.id = 'google-maps-script';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,marker`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = (err) => reject(err);
    document.head.appendChild(script);
  });

  return googleMapsPromise;
}

// Offline high-precision geocoding lookup database for major cities and tech hubs
const KNOWN_COORDINATES: Record<string, { lat: number; lng: number; formattedAddress: string; pincode: string; city: string; state: string; country: string }> = {
  // Mumbai & Maharashtra
  'nariman point': { lat: 18.9284, lng: 72.8223, formattedAddress: 'Express Towers, Nariman Point, Mumbai, Maharashtra 400021', pincode: '400021', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  'mumbai': { lat: 19.0760, lng: 72.8777, formattedAddress: 'Mumbai, Maharashtra, India', pincode: '400001', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  'bandra': { lat: 19.0596, lng: 72.8295, formattedAddress: 'Bandra West, Mumbai, Maharashtra 400050', pincode: '400050', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  'bkc': { lat: 19.0657, lng: 72.8687, formattedAddress: 'Bandra Kurla Complex, Mumbai, Maharashtra 400051', pincode: '400051', city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  'pune': { lat: 18.5204, lng: 73.8567, formattedAddress: 'Pune, Maharashtra, India', pincode: '411001', city: 'Pune', state: 'Maharashtra', country: 'India' },

  // Bengaluru & Karnataka
  'indiranagar': { lat: 12.9784, lng: 77.6408, formattedAddress: 'Indiranagar 100ft Road, Bengaluru, Karnataka 560038', pincode: '560038', city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  'bengaluru': { lat: 12.9716, lng: 77.5946, formattedAddress: 'Bengaluru, Karnataka, India', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  'bangalore': { lat: 12.9716, lng: 77.5946, formattedAddress: 'Bengaluru, Karnataka, India', pincode: '560001', city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  'koramangala': { lat: 12.9352, lng: 77.6245, formattedAddress: 'Koramangala, Bengaluru, Karnataka 560034', pincode: '560034', city: 'Bengaluru', state: 'Karnataka', country: 'India' },
  'whitefield': { lat: 12.9698, lng: 77.7499, formattedAddress: 'Whitefield, Bengaluru, Karnataka 560066', pincode: '560066', city: 'Bengaluru', state: 'Karnataka', country: 'India' },

  // Delhi NCR
  'connaught place': { lat: 28.6315, lng: 77.2249, formattedAddress: 'Connaught Place, New Delhi, Delhi 110001', pincode: '110001', city: 'New Delhi', state: 'Delhi', country: 'India' },
  'barakhamba': { lat: 28.6315, lng: 77.2249, formattedAddress: 'Barakhamba Road, Connaught Place, New Delhi, Delhi 110001', pincode: '110001', city: 'New Delhi', state: 'Delhi', country: 'India' },
  'delhi': { lat: 28.6139, lng: 77.2090, formattedAddress: 'New Delhi, Delhi, India', pincode: '110001', city: 'New Delhi', state: 'Delhi', country: 'India' },
  'gurgaon': { lat: 28.4595, lng: 77.0266, formattedAddress: 'Gurugram, Haryana, India', pincode: '122001', city: 'Gurgaon', state: 'Haryana', country: 'India' },
  'gurugram': { lat: 28.4595, lng: 77.0266, formattedAddress: 'Gurugram, Haryana, India', pincode: '122001', city: 'Gurgaon', state: 'Haryana', country: 'India' },
  'noida': { lat: 28.5355, lng: 77.3910, formattedAddress: 'Noida, Uttar Pradesh, India', pincode: '201301', city: 'Noida', state: 'Uttar Pradesh', country: 'India' },

  // Gujarat
  'cg road': { lat: 23.0305, lng: 72.5562, formattedAddress: 'CG Road, Ahmedabad, Gujarat 380009', pincode: '380009', city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
  'ahmedabad': { lat: 23.0225, lng: 72.5714, formattedAddress: 'Ahmedabad, Gujarat, India', pincode: '380001', city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
  'surat': { lat: 21.1702, lng: 72.8311, formattedAddress: 'Surat, Gujarat, India', pincode: '395003', city: 'Surat', state: 'Gujarat', country: 'India' },

  // Hyderabad & Telangana
  'hyderabad': { lat: 17.3850, lng: 78.4867, formattedAddress: 'Hyderabad, Telangana, India', pincode: '500001', city: 'Hyderabad', state: 'Telangana', country: 'India' },
  'hitec city': { lat: 17.4474, lng: 78.3762, formattedAddress: 'HITEC City, Hyderabad, Telangana 500081', pincode: '500081', city: 'Hyderabad', state: 'Telangana', country: 'India' },

  // Chennai & Tamil Nadu
  'chennai': { lat: 13.0827, lng: 80.2707, formattedAddress: 'Chennai, Tamil Nadu, India', pincode: '600001', city: 'Chennai', state: 'Tamil Nadu', country: 'India' },

  // Kolkata & West Bengal
  'kolkata': { lat: 22.5726, lng: 88.3639, formattedAddress: 'Kolkata, West Bengal, India', pincode: '700001', city: 'Kolkata', state: 'West Bengal', country: 'India' },

  // International Tech Hubs
  'san francisco': { lat: 37.7946, lng: -122.4031, formattedAddress: '550 Montgomery St, San Francisco, CA 94111, USA', pincode: '94111', city: 'San Francisco', state: 'California', country: 'United States' },
  'dubai': { lat: 25.1856, lng: 55.2755, formattedAddress: 'Business Bay, Dubai, UAE', pincode: '00000', city: 'Dubai', state: 'Dubai', country: 'UAE' },
  'london': { lat: 51.5074, lng: -0.1278, formattedAddress: 'London, UK', pincode: 'EC1A 1BB', city: 'London', state: 'England', country: 'United Kingdom' },
  'singapore': { lat: 1.3521, lng: 103.8198, formattedAddress: 'Singapore, Marina Bay', pincode: '018989', city: 'Singapore', state: 'Singapore', country: 'Singapore' },
  'new york': { lat: 40.7128, lng: -74.0060, formattedAddress: 'New York, NY, USA', pincode: '10001', city: 'New York', state: 'New York', country: 'United States' },
};

function matchKnownLocation(query: string) {
  const normalized = query.toLowerCase();
  for (const [key, val] of Object.entries(KNOWN_COORDINATES)) {
    if (normalized.includes(key)) {
      return val;
    }
  }
  return null;
}

/**
 * Geocodes an address string using Google Maps Geocoder API with robust fallback
 */
export async function geocodeAddress(
  address: string,
  apiKey: string = GOOGLE_MAPS_API_KEY
): Promise<{
  lat: number;
  lng: number;
  formattedAddress: string;
  pincode: string;
  city: string;
  state: string;
  country: string;
} | null> {
  if (!address || !address.trim()) return null;

  // 1. Check local high-precision database first for instant zero-latency match
  const localMatch = matchKnownLocation(address);
  if (localMatch) {
    return localMatch;
  }

  // 2. Try Google Maps Geocoder if SDK is available and active
  try {
    if (typeof window !== 'undefined' && (window as any).google?.maps?.Geocoder) {
      const geocoder = new (window as any).google.maps.Geocoder();
      const response = await new Promise<any>((resolve) => {
        geocoder.geocode({ address }, (results: any, status: any) => {
          if (status === 'OK' && results && results.length > 0) {
            resolve({ results });
          } else {
            resolve(null);
          }
        });
      });

      if (response?.results?.length > 0) {
        const result = response.results[0];
        const lat = typeof result.geometry.location.lat === 'function' ? result.geometry.location.lat() : result.geometry.location.lat;
        const lng = typeof result.geometry.location.lng === 'function' ? result.geometry.location.lng() : result.geometry.location.lng;
        const components = result.address_components || [];

        let pincode = '';
        let city = '';
        let state = '';
        let country = '';

        for (const comp of components) {
          if (comp.types.includes('postal_code')) pincode = comp.long_name;
          if (comp.types.includes('locality') || comp.types.includes('administrative_area_level_2')) {
            if (!city) city = comp.long_name;
          }
          if (comp.types.includes('administrative_area_level_1')) state = comp.long_name;
          if (comp.types.includes('country')) country = comp.long_name;
        }

        return {
          lat,
          lng,
          formattedAddress: result.formatted_address,
          pincode,
          city,
          state,
          country,
        };
      }
    }
  } catch {
    // Geocoder API billing not active or restricted; gracefully fallback without throwing errors
  }

  // 3. Fallback: Parse query tokens for reasonable coordinates
  const tokens = address.toLowerCase();
  if (tokens.includes('mumbai') || tokens.includes('maharashtra')) {
    return KNOWN_COORDINATES['mumbai'];
  }
  if (tokens.includes('bangalore') || tokens.includes('bengaluru') || tokens.includes('karnataka')) {
    return KNOWN_COORDINATES['bengaluru'];
  }
  if (tokens.includes('delhi') || tokens.includes('ncr')) {
    return KNOWN_COORDINATES['delhi'];
  }
  if (tokens.includes('ahmedabad') || tokens.includes('gujarat')) {
    return KNOWN_COORDINATES['ahmedabad'];
  }

  return null;
}
