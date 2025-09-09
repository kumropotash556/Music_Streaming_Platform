import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useGetLikedSongsQuery } from '../redux/services/authApi';
import { setActiveSong, playPause } from '../redux/features/playerSlice';
import SongCard from './SongCard';

const LikedSongs = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { isPlaying, activeSong } = useSelector((state) => state.player);
  const dispatch = useDispatch();
  const { data: likedSongs, isLoading } = useGetLikedSongsQuery(undefined, {
    skip: !isAuthenticated,
  });

  const uniqueSongs = [];
  const seen = new Set();
  likedSongs?.forEach(song => {
    const key = song.song_key || song.key || song.id;
    if (!seen.has(key)) {
      seen.add(key);
      // Format the song data to match the player's expected structure
      const formattedSong = {
        key: key,
        title: song.title,
        subtitle: song.artist,
        images: {
          coverart: song.image_url,
          background: song.image_url
        },
        artists: [{
          adamid: key
        }],
        hub: {
          actions: [
            { uri: song.url }
          ]
        },
        url: song.url,
        previews: [{ url: song.url }]
      };
      uniqueSongs.push(formattedSong);
    }
  });

  const handlePlayPause = (song, i) => {
    console.log('Playing song:', song); // Debug log
    dispatch(setActiveSong({ song, data: uniqueSongs, i }));
    dispatch(playPause(true));
  };

  const handlePauseClick = () => {
    dispatch(playPause(false));
  };

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-white">
        <h2 className="text-2xl font-bold mb-4">Please log in to view your liked songs</h2>
        <p className="text-gray-400">Sign in to access your favorite tracks</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-white mb-6">Liked Songs</h2>
      {uniqueSongs.length === 0 ? (
        <div className="text-center text-gray-400">
          <p>You haven't liked any songs yet</p>
          <p className="mt-2">Start exploring and add some songs to your collection!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-10">
          {uniqueSongs.map((song, idx) => (
            <SongCard 
              key={song.key} 
              song={song} 
              i={idx}
              isPlaying={isPlaying}
              activeSong={activeSong}
              handlePauseClick={handlePauseClick}
              handlePlayClick={() => handlePlayPause(song, idx)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default LikedSongs; 