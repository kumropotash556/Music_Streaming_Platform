import React from 'react';
import { useSelector } from 'react-redux';
import { useLikeSongMutation, useUnlikeSongMutation, useGetLikedSongsQuery } from '../redux/services/authApi';
import { HeartIcon as HeartOutline } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';

const SaveSongButton = ({ song }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  const [likeSong] = useLikeSongMutation();
  const [unlikeSong] = useUnlikeSongMutation();
  const { data: likedSongs = [], refetch } = useGetLikedSongsQuery(undefined, { skip: !isAuthenticated });

  const isLiked = likedSongs.some(
    (liked) => (liked.song_key || liked.key || liked.id) === (song.key || song.song_key || song.id)
  );

  const handleLikeClick = async () => {
    if (!isAuthenticated) {
      // You might want to show a login prompt here
      return;
    }

    const audioUrl =
      (song.previews && song.previews[0]?.url) ||
      (song.hub && song.hub.actions && song.hub.actions[1]?.uri) ||
      song.url ||
      '';
    const isPlayable = audioUrl && /\.(mp3|m4a|aac|wav|ogg)$/i.test(audioUrl);

    if (!isPlayable) {
      alert('This song cannot be liked because it has no playable audio preview.');
      return;
    }

    try {
      if (isLiked) {
        await unlikeSong(song.key || song.song_key || song.id).unwrap();
      } else {
        await likeSong({
          song_key: song.key,
          title: song.title,
          artist: song.subtitle || song.artist,
          image_url: song.images?.coverart || song.image_url,
          url: audioUrl,
        }).unwrap();
      }
      refetch();
    } catch (error) {
      console.error('Failed to update like status:', error);
    }
  };

  return (
    <button
      onClick={handleLikeClick}
      className={`p-2 rounded-full transition-colors duration-200 ${
        isLiked ? 'text-red-500 hover:text-red-600' : 'text-white hover:text-gray-300'
      }`}
      title={isLiked ? 'Remove from Liked Songs' : 'Add to Liked Songs'}
    >
      {isLiked ? (
        <HeartSolid className="h-6 w-6" />
      ) : (
        <HeartOutline className="h-6 w-6" />
      )}
    </button>
  );
};

export default SaveSongButton; 