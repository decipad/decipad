import React, { useEffect, useRef, useState } from 'react';

const YouTubePlayer = ({ videoId, thumbnailUrl }) => {
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const playerRef = useRef(null);

  useEffect(() => {
    const onYouTubePlayerAPIReady = () => {
      playerRef.current = new window.YT.Player('youtube-player', {
        videoId,
        playerVars: {
          autoplay: 0,
        },
        events: {
          onReady: (event) => {
            playerRef.current = event.target; // Update the playerRef.current to the YouTube player instance
            setPlayerLoaded(true);
          },
        },
      });
    };

    // Check if the YouTube Player API script is already loaded
    if (window.YT && typeof window.YT.Player === 'function') {
      onYouTubePlayerAPIReady();
    } else {
      // Load the YouTube Player API script
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/player_api';

      const firstScriptTag = document.getElementsByTagName('script')[0];
      firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);

      // Assign a global function for the YouTube Player API to call
      window.onYouTubePlayerAPIReady = onYouTubePlayerAPIReady;
    }

    // Clean up the global function when the component is unmounted
    return () => {
      delete window.onYouTubePlayerAPIReady;
    };
  }, [videoId]);

  const playVideo = () => {
    if (playerRef.current) {
      playerRef.current.playVideo();

      const thumbnail = document.getElementById('youtube-thumbnail');
      const player = document.getElementById('youtube-player');

      if (thumbnail && player) {
        thumbnail.style.display = 'none';
        player.style.display = 'block';
      }
    }
  };

  return (
    <div
      style={{
        width: '640px',
        height: '360px',
      }}
    >
      <div
        id="youtube-thumbnail"
        onClick={playVideo}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          backgroundImage: `url('${thumbnailUrl}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          cursor: 'pointer',
        }}
      />
      <div
        id="youtube-player"
        style={{
          width: '100%',
          height: '100%',
          display: 'none',
        }}
      />
      <div className="triangle"></div>
      <style>
        {`
          #youtube-thumbnail::after {
            content: "";
            display: block;
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            width: 0;
            height: 0;
            border-top: 20px solid transparent;
            border-bottom: 20px solid transparent;
            border-left: 40px solid darkgray;
            border-radius: 5px;
            transition: transform 0.3s;
          }

          #youtube-thumbnail:hover::after {
            transform: translate(-50%, -50%) scale(1.2);
          }
        `}
      </style>
    </div>
  );
};

export default YouTubePlayer;
