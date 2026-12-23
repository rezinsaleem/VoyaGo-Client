import type { PlaceSearch, PlaceSuggestion } from './placeSearch';

/**
 * Intercity hubs with their centre coordinates, for place search when no Google
 * Maps key is configured (local development, demos). Search matches rides within
 * a radius of these points, so a city centre is precise enough.
 */
export const INDIAN_CITIES: [name: string, state: string, lat: number, lng: number][] = [
  ['Kochi', 'Kerala', 9.9312, 76.2673],
  ['Thiruvananthapuram', 'Kerala', 8.5241, 76.9366],
  ['Kozhikode', 'Kerala', 11.2588, 75.7804],
  ['Kannur', 'Kerala', 11.8745, 75.3704],
  ['Thrissur', 'Kerala', 10.5276, 76.2144],
  ['Kollam', 'Kerala', 8.8932, 76.6141],
  ['Kottayam', 'Kerala', 9.5916, 76.5222],
  ['Alappuzha', 'Kerala', 9.4981, 76.3388],
  ['Palakkad', 'Kerala', 10.7867, 76.6548],
  ['Malappuram', 'Kerala', 11.051, 76.0711],
  ['Kasaragod', 'Kerala', 12.4996, 74.9869],
  ['Bengaluru', 'Karnataka', 12.9716, 77.5946],
  ['Mysuru', 'Karnataka', 12.2958, 76.6394],
  ['Mangaluru', 'Karnataka', 12.9141, 74.856],
  ['Hubballi', 'Karnataka', 15.3647, 75.124],
  ['Chennai', 'Tamil Nadu', 13.0827, 80.2707],
  ['Coimbatore', 'Tamil Nadu', 11.0168, 76.9558],
  ['Madurai', 'Tamil Nadu', 9.9252, 78.1198],
  ['Tiruchirappalli', 'Tamil Nadu', 10.7905, 78.7047],
  ['Salem', 'Tamil Nadu', 11.6643, 78.146],
  ['Puducherry', 'Puducherry', 11.9416, 79.8083],
  ['Hyderabad', 'Telangana', 17.385, 78.4867],
  ['Visakhapatnam', 'Andhra Pradesh', 17.6868, 83.2185],
  ['Vijayawada', 'Andhra Pradesh', 16.5062, 80.648],
  ['Tirupati', 'Andhra Pradesh', 13.6288, 79.4192],
  ['Panaji', 'Goa', 15.4909, 73.8278],
  ['Mumbai', 'Maharashtra', 19.076, 72.8777],
  ['Pune', 'Maharashtra', 18.5204, 73.8567],
  ['Nagpur', 'Maharashtra', 21.1458, 79.0882],
  ['Nashik', 'Maharashtra', 19.9975, 73.7898],
  ['Ahmedabad', 'Gujarat', 23.0225, 72.5714],
  ['Surat', 'Gujarat', 21.1702, 72.8311],
  ['Vadodara', 'Gujarat', 22.3072, 73.1812],
  ['Jaipur', 'Rajasthan', 26.9124, 75.7873],
  ['Udaipur', 'Rajasthan', 24.5854, 73.7125],
  ['Delhi', 'Delhi', 28.6139, 77.209],
  ['Chandigarh', 'Chandigarh', 30.7333, 76.7794],
  ['Agra', 'Uttar Pradesh', 27.1767, 78.0081],
  ['Lucknow', 'Uttar Pradesh', 26.8467, 80.9462],
  ['Varanasi', 'Uttar Pradesh', 25.3176, 82.9739],
  ['Dehradun', 'Uttarakhand', 30.3165, 78.0322],
  ['Bhopal', 'Madhya Pradesh', 23.2599, 77.4126],
  ['Indore', 'Madhya Pradesh', 22.7196, 75.8577],
  ['Kolkata', 'West Bengal', 22.5726, 88.3639],
  ['Bhubaneswar', 'Odisha', 20.2961, 85.8245],
  ['Patna', 'Bihar', 25.5941, 85.1376],
  ['Guwahati', 'Assam', 26.1445, 91.7362],
];

/** Place search over INDIAN_CITIES: prefix matches first, then anywhere in the name. */
export function createCitySearch(): PlaceSearch {
  return {
    async suggest(input) {
      const q = input.trim().toLowerCase();
      if (!q) return [];
      const score = ([name, state]: (typeof INDIAN_CITIES)[number]) => {
        const n = name.toLowerCase();
        if (n.startsWith(q)) return 0;
        if (n.includes(q)) return 1;
        if (state.toLowerCase().startsWith(q)) return 2;
        return -1;
      };
      return INDIAN_CITIES.map((c) => [c, score(c)] as const)
        .filter(([, s]) => s >= 0)
        .sort((a, b) => a[1] - b[1])
        .slice(0, 6)
        .map(([[name, state, lat, lng]]): PlaceSuggestion => {
          const address = `${name}, ${state}, India`;
          return {
            id: address,
            label: address,
            main: name,
            secondary: `${state}, India`,
            resolve: async () => ({ address, lat, lng }),
          };
        });
    },
    reset() {},
  };
}
