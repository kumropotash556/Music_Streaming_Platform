import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { useState } from 'react';
import { debounce } from 'lodash';

const transformSongData = (data) => {
  if (!data) return [];
  
  return data.map((item) => ({
    key: item.id,
    title: item.attributes.name,
    subtitle: item.attributes.artistName,
    images: {
      coverart: item.attributes.artwork.url,
      background: item.attributes.artwork.url
    },
    artists: [{
      adamid: item.id
    }],
    url: item.attributes.url,
    previews: item.attributes.previews,
    genreNames: item.attributes.genreNames
  }));
};

const debouncedSearch = debounce((searchTerm, fetchFunction) => {
  fetchFunction(searchTerm);
}, 500);

console.log('SHAZAM API HOST:', import.meta.env.VITE_SHAZAM_API_HOST);

export const shazamCoreApi = createApi({
  reducerPath: 'shazamCoreApi',
  baseQuery: fetchBaseQuery({
    baseUrl: `https://${import.meta.env.VITE_SHAZAM_API_HOST}/`,
    prepareHeaders: (headers) => {
      headers.set('X-RapidAPI-Key', import.meta.env.VITE_SHAZAM_API_KEY);
      headers.set('X-RapidAPI-Host', import.meta.env.VITE_SHAZAM_API_HOST);
      return headers;
    },
  }),
  endpoints: (builder) => ({
    getTopCharts: builder.query({
      query: () => 'v1/charts/world?country_code=US',
      transformResponse: transformSongData,
      async onQueryStarted(_, { queryFulfilled }) {
        try {
          await new Promise(resolve => setTimeout(resolve, 1000));
          await queryFulfilled;
        } catch (err) {
          console.error('API request failed:', err);
          if (err && err.error) {
            console.error('Error details:', err.error);
          }
        }
      },
    }),
    getSongsByGenre: builder.query({
      query: (genre) => `v1/charts/genre-world?genre_code=${genre}&country_code=US`,
      transformResponse: transformSongData
    }),
    getSongsByCountry: builder.query({
      query: (countryCode) => `v1/charts/country?country_code=${countryCode}`,
      transformResponse: transformSongData
    }),
    getSongsBySearch: builder.query({
      query: (searchTerm) => `v1/search/multi?search_type=SONGS_ARTISTS&query=${searchTerm}`,
      transformResponse: (response) => {
        if (!response?.tracks?.hits) return [];
        return response.tracks.hits.map((hit) => ({
          key: hit.track.key,
          title: hit.track.title,
          subtitle: hit.track.subtitle,
          images: hit.track.images,
          artists: hit.track.artists,
          url: hit.track.url,
          previews: hit.track.previews || [{ url: hit.track.hub?.actions?.[1]?.uri }],
          hub: hit.track.hub,
          genreNames: hit.track.genres
        }));
      }
    }),
    getArtistDetails: builder.query({
      query: (artistId) => `v2/artists/details?artist_id=${artistId}`,
      transformResponse: (response) => {
        if (!response?.data?.[0]) return null;
        return {
          data: [{
            ...response.data[0],
            attributes: {
              ...response.data[0].attributes,
              artwork: {
                url: response.data[0].attributes.artwork.url
              }
            }
          }]
        };
      }
    }),
    getSongDetails: builder.query({
      query: ({ songid }) => `v1/tracks/details?track_id=${songid}`,
      transformResponse: (response) => {
        if (!response) return null;
        return {
          ...response,
          images: {
            coverart: response.images?.coverart || response.artwork?.url
          }
        };
      }
    }),
    getSongRelated: builder.query({
      query: ({ songid }) => `v1/tracks/related?track_id=${songid}`,
      transformResponse: transformSongData
    }),
    getSearchSuggestions: builder.query({
      query: (searchTerm) => `v1/search/suggest?query=${searchTerm}`,
      transformResponse: (response) => {
        if (!response?.hints) return [];
        return response.hints.map(hint => hint.term);
      }
    }),
    getArtistDetailsRapid: builder.query({
      query: (artistId) => ({
        url: `v2/artists/details?artist_id=${artistId}`,
        headers: {
          'x-rapidapi-host': 'shazam-core.p.rapidapi.com',
          'x-rapidapi-key': 'e7d28e04famshcfb20376eb15ed2p1f056ejsn9afd27b05afd',
        },
      }),
    }),
  }),
});

export const {
  useGetTopChartsQuery,
  useGetSongsByGenreQuery,
  useGetSongsByCountryQuery,
  useGetSongsBySearchQuery,
  useGetArtistDetailsQuery,
  useGetSongDetailsQuery,
  useGetSongRelatedQuery,
  useGetSearchSuggestionsQuery,
  useGetArtistDetailsRapidQuery,
} = shazamCoreApi;
