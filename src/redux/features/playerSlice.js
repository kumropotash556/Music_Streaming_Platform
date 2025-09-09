import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentSongs: [],
  currentIndex: 0,
  isActive: false,
  isPlaying: false,
  activeSong: {},
  genreListId: '',
};

const playerSlice = createSlice({
  name: 'player',
  initialState,
  reducers: {
    setActiveSong: (state, action) => {
      state.activeSong = action.payload.song;
      state.isActive = true;
      state.isPlaying = false;

      if (action.payload?.data?.tracks?.hits) {
        state.currentSongs = action.payload.data.tracks.hits;
      } else if (action.payload?.data?.properties) {
        state.currentSongs = action.payload?.data?.tracks;
      } else {
        state.currentSongs = action.payload.data;
      }

      state.currentIndex = action.payload.i;
    },

    nextSong: (state, action) => {
      if (state.currentSongs[action.payload]?.track) {
        state.activeSong = state.currentSongs[action.payload]?.track;
      } else if (state.currentSongs[action.payload]?.attributes) {
        state.activeSong = {
          key: state.currentSongs[action.payload].id,
          title: state.currentSongs[action.payload].attributes.name,
          subtitle: state.currentSongs[action.payload].attributes.artistName,
          images: {
            coverart: state.currentSongs[action.payload].attributes.artwork.url,
            background: state.currentSongs[action.payload].attributes.artwork.url
          },
          artists: [{
            adamid: state.currentSongs[action.payload].id
          }]
        };
      } else {
        state.activeSong = state.currentSongs[action.payload];
      }

      state.currentIndex = action.payload;
      state.isActive = true;
    },

    prevSong: (state, action) => {
      if (state.currentSongs[action.payload]?.track) {
        state.activeSong = state.currentSongs[action.payload]?.track;
      } else if (state.currentSongs[action.payload]?.attributes) {
        state.activeSong = {
          key: state.currentSongs[action.payload].id,
          title: state.currentSongs[action.payload].attributes.name,
          subtitle: state.currentSongs[action.payload].attributes.artistName,
          images: {
            coverart: state.currentSongs[action.payload].attributes.artwork.url,
            background: state.currentSongs[action.payload].attributes.artwork.url
          },
          artists: [{
            adamid: state.currentSongs[action.payload].id
          }]
        };
      } else {
        state.activeSong = state.currentSongs[action.payload];
      }

      state.currentIndex = action.payload;
      state.isActive = true;
    },

    playPause: (state, action) => {
      state.isPlaying = action.payload;
    },

    selectGenreListId: (state, action) => {
      state.genreListId = action.payload;
    },

    resetPlayer: (state) => {
      state.currentSongs = [];
      state.currentIndex = 0;
      state.isActive = false;
      state.isPlaying = false;
      state.activeSong = {};
    },
  },
});

export const { 
  setActiveSong, 
  nextSong, 
  prevSong, 
  playPause, 
  selectGenreListId,
  resetPlayer 
} = playerSlice.actions;

export default playerSlice.reducer;
