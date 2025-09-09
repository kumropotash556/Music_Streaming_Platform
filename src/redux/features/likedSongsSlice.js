import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_URL = 'http://localhost:5000/api';

// Async thunks
export const fetchLikedSongs = createAsyncThunk(
  'likedSongs/fetchLikedSongs',
  async (_, { getState }) => {
    const { token } = getState().auth;
    const response = await fetch(`${API_URL}/liked-songs`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to fetch liked songs');
    return response.json();
  }
);

export const addLikedSong = createAsyncThunk(
  'likedSongs/addLikedSong',
  async (song, { getState }) => {
    const { token } = getState().auth;
    const response = await fetch(`${API_URL}/liked-songs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(song),
    });
    if (!response.ok) throw new Error('Failed to add song');
    return song;
  }
);

export const removeLikedSong = createAsyncThunk(
  'likedSongs/removeLikedSong',
  async (songKey, { getState }) => {
    const { token } = getState().auth;
    const response = await fetch(`${API_URL}/liked-songs/${songKey}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (!response.ok) throw new Error('Failed to remove song');
    return songKey;
  }
);

const likedSongsSlice = createSlice({
  name: 'likedSongs',
  initialState: {
    songs: [],
    status: 'idle',
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLikedSongs.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchLikedSongs.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.songs = action.payload;
      })
      .addCase(fetchLikedSongs.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message;
      })
      .addCase(addLikedSong.fulfilled, (state, action) => {
        state.songs.push(action.payload);
      })
      .addCase(removeLikedSong.fulfilled, (state, action) => {
        state.songs = state.songs.filter(song => song.song_key !== action.payload);
      });
  },
});

export default likedSongsSlice.reducer; 