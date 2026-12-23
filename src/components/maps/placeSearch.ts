/**
 * Place autocomplete over Google's two Places APIs: Places API (New) first,
 * the legacy AutocompleteService as a fallback, so the app works with keys that
 * have either enabled. (Google closed the legacy service to new projects in
 * March 2025; older keys may only have that one.)
 */

export interface PlaceSuggestion {
  id: string;
  /** Full text, e.g. "Kochi, Kerala, India". */
  label: string;
  main: string;
  secondary: string;
  resolve(): Promise<SelectedPlace>;
}

export interface SelectedPlace {
  address: string;
  lat: number;
  lng: number;
}

export interface PlaceSearch {
  suggest(input: string): Promise<PlaceSuggestion[]>;
  /** Start a new billing session (after a place is picked). */
  reset(): void;
}

export function createPlaceSearch(places: google.maps.PlacesLibrary): PlaceSearch {
  let token = new places.AutocompleteSessionToken();
  let useLegacy = !('AutocompleteSuggestion' in places);
  let legacy: google.maps.places.AutocompleteService | undefined;
  let geocoder: google.maps.Geocoder | undefined;

  async function suggestNew(input: string): Promise<PlaceSuggestion[]> {
    const { suggestions } = await places.AutocompleteSuggestion.fetchAutocompleteSuggestions({
      input,
      sessionToken: token,
    });
    return suggestions.flatMap(({ placePrediction: p }) =>
      p
        ? [
            {
              id: p.placeId,
              label: p.text.toString(),
              main: p.mainText?.toString() ?? p.text.toString(),
              secondary: p.secondaryText?.toString() ?? '',
              resolve: async () => {
                const place = p.toPlace();
                await place.fetchFields({ fields: ['location', 'formattedAddress'] });
                if (!place.location) throw new Error('Place has no location');
                return {
                  address: place.formattedAddress ?? p.text.toString(),
                  lat: place.location.lat(),
                  lng: place.location.lng(),
                };
              },
            },
          ]
        : [],
    );
  }

  async function suggestLegacy(input: string): Promise<PlaceSuggestion[]> {
    legacy ??= new places.AutocompleteService();
    const { predictions } = await legacy.getPlacePredictions({ input, sessionToken: token });
    return predictions.map((p) => ({
      id: p.place_id,
      label: p.description,
      main: p.structured_formatting.main_text,
      secondary: p.structured_formatting.secondary_text ?? '',
      resolve: async () => {
        geocoder ??= new google.maps.Geocoder();
        const { results } = await geocoder.geocode({ placeId: p.place_id });
        const location = results[0]?.geometry.location;
        if (!location) throw new Error('Place has no location');
        return { address: p.description, lat: location.lat(), lng: location.lng() };
      },
    }));
  }

  return {
    async suggest(input) {
      if (!input.trim()) return [];
      if (!useLegacy) {
        try {
          return await suggestNew(input);
        } catch {
          useLegacy = true; // e.g. Places API (New) not enabled for this key
        }
      }
      return suggestLegacy(input);
    },
    reset() {
      token = new places.AutocompleteSessionToken();
    },
  };
}
