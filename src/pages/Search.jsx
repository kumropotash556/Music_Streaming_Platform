import React, { useCallback, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';

import { Error, Loader, SongCard } from '../components';
import { useGetSongsBySearchQuery } from '../redux/services/shazamCore';
import { resetPlayer } from '../redux/features/playerSlice';

const Search = () => {
  const { searchTerm } = useParams();
  const dispatch = useDispatch();
  const { activeSong, isPlaying } = useSelector((state) => state.player);
  
  // Reset player state when component unmounts
  useEffect(() => {
    return () => {
      dispatch(resetPlayer());
    };
  }, [dispatch]);

  // Add skip condition to prevent unnecessary API calls
  const { data, isFetching, error } = useGetSongsBySearchQuery(searchTerm, {
    refetchOnError: false,
    skip: !searchTerm || searchTerm.length < 2,
  });

  // Memoize the songs array to prevent unnecessary re-renders
  const songs = React.useMemo(() => {
    if (!data) return [];
    
    // Format the songs data to ensure consistent structure
    const formattedSongs = data?.tracks?.hits 
      ? data.tracks.hits.map((hit) => ({
          ...hit.track,
          key: hit.track.key || hit.track.id,
          title: hit.track.title || hit.track.heading?.title,
          subtitle: hit.track.subtitle || hit.track.heading?.subtitle,
          images: {
            coverart: hit.track.images?.coverart || hit.track.share?.image,
            background: hit.track.images?.background || hit.track.share?.image
          }
        }))
      : Array.isArray(data) 
        ? data.map(song => ({
            ...song,
            key: song.key || song.id,
            title: song.title || song.heading?.title,
            subtitle: song.subtitle || song.heading?.subtitle,
            images: {
              coverart: song.images?.coverart || song.share?.image,
              background: song.images?.background || song.share?.image
            }
          }))
        : [];

    return formattedSongs;
  }, [data]);

  if (isFetching) return <Loader title={`Searching ${searchTerm}...`} />;

  if (error) {
    if (error.status === 429) {
      return (
        <div className="flex flex-col items-center justify-center mt-8">
          <div className="text-white text-xl mb-4">Rate limit exceeded</div>
          <div className="text-gray-400">Please wait a moment before searching again</div>
        </div>
      );
    }
    return <Error />;
  }

  return (
    <div className="flex flex-col">
      <h2 className="font-bold text-3xl text-white text-left mt-4 mb-10">
        Showing results for <span className="font-black">{searchTerm}</span>
      </h2>

      <div className="flex flex-wrap sm:justify-start justify-center gap-8">
        {songs.length > 0 ? (
          songs.map((song, i) => (
            <SongCard
              key={song.key}
              song={song}
              isPlaying={isPlaying}
              activeSong={activeSong}
              data={songs}
              i={i}
            />
          ))
        ) : (
          <div className="text-white text-xl">No songs found</div>
        )}
      </div>
    </div>
  );
};

export default Search;