/* eslint-disable jsx-a11y/media-has-caption */
import React, { useRef, useEffect } from 'react';

const Player = ({ activeSong, isPlaying, volume, seekTime, onEnded, onTimeUpdate, onLoadedData, repeat }) => {
  const ref = useRef(null);

  useEffect(() => {
    if (ref.current) {
      if (isPlaying) {
        ref.current.play();
      } else {
        ref.current.pause();
      }
    }
  }, [isPlaying, activeSong]);

  useEffect(() => {
    ref.current.volume = volume;
  }, [volume]);

  useEffect(() => {
    ref.current.currentTime = seekTime;
  }, [seekTime]);

  // Get the audio source URL
  const getAudioSrc = () => {
    if (!activeSong) return null;
    
    // Try different possible sources in order of preference
    return activeSong?.previews?.[0]?.url || 
           activeSong?.hub?.actions?.[0]?.uri || 
           activeSong?.hub?.actions?.[1]?.uri || 
           activeSong?.url;
  };

  const audioSrc = getAudioSrc();
  console.log('Audio source:', audioSrc); // Debug log

  return (
    <>
      <audio
        src={audioSrc}
        ref={ref}
        loop={repeat}
        onEnded={onEnded}
        onTimeUpdate={onTimeUpdate}
        onLoadedData={onLoadedData}
        onError={(e) => console.error('Audio error:', e)}
      />
    </>
  );
};

export default Player;
