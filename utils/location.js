/**
 * Location utilities
 * Functions for IP geolocation and location handling
 */

/**
 * Get location data from IP address using GeoJS API
 * @param {string} ip - The IP address to geolocate
 * @returns {Promise<Object>} Location data
 */
export async function getLocationFromIp(ip) {
  try {
    const response = await fetch(`https://get.geojs.io/v1/ip/geo/${ip}.json`);
    
    if (!response.ok) {
      throw new Error(`GeoJS API error: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching location from IP:', error.message);
    return null;
  }
}

/**
 * Format location coordinates as string
 * @param {number} latitude - Latitude coordinate
 * @param {number} longitude - Longitude coordinate
 * @returns {string} Formatted location string
 */
export function formatLocationString(latitude, longitude) {
  if (!latitude || !longitude) {
    return null;
  }
  
  return `${latitude},${longitude}`;
}