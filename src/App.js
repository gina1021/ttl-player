import { useState, useEffect, useRef } from 'react';
import './App.css';
import { IoPlay, IoPause, IoPlayBack, IoPlayForward } from "react-icons/io5";


// music 디렉토리의 모든 mp3 파일을 동적으로 불러오기
const musicContext = require.context('./music', false, /\.mp3$/);

// 파일명에서 트랙 이름 추출 (예: "01.Bittersweet.mp3" -> "Bittersweet")
const getTrackName = (filename) => {
  const name = filename.replace(/^\d+\./, '').replace(/\.mp3$/, '');
  return name || filename;
};

// 트랙 목록 생성 (파일명 순서대로 정렬)
const allFiles = musicContext.keys().sort((a, b) => {
  // 파일명 앞의 숫자로 정렬
  const getNumber = (path) => {
    const match = path.match(/(\d+)\./);
    return match ? parseInt(match[1], 10) : 999;
  };
  return getNumber(a) - getNumber(b);
});

const tracks = allFiles.map((path, index) => {
  const filename = path.replace('./', '');
  return {
    id: index + 1,
    name: getTrackName(filename),
    file: musicContext(path),
  };
});

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(1);
  const audioRef = useRef(null);

  useEffect(() => {
    // 트랙 변경(및 최초 로드) 시 자동 로드/재생 시도
    const audio = audioRef.current;
    if (!audio) return;

    const handleCanPlay = () => {
      audio.play().then(() => {
        setIsPlaying(true);
      }).catch((error) => {
        console.log('자동 재생 실패:', error);
      });
    };

    audio.addEventListener('canplay', handleCanPlay, { once: true });
    audio.load();

    return () => {
      audio.removeEventListener('canplay', handleCanPlay);
    };
  }, [currentTrack]);

  const handlePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      setIsPlaying(false);
      return;
    }

    audio.play().then(() => {
      setIsPlaying(true);
    }).catch((error) => {
      console.log('재생 실패:', error);
    });
  };

  const handleTrackChange = (trackId) => {
    setCurrentTrack(trackId);
  };

  const handleNext = () => {
    const nextTrack = currentTrack < tracks.length ? currentTrack + 1 : 1;
    handleTrackChange(nextTrack);
  };

  const handlePrevious = () => {
    const prevTrack = currentTrack > 1 ? currentTrack - 1 : tracks.length;
    handleTrackChange(prevTrack);
  };

  const currentTrackData = tracks.find(t => t.id === currentTrack);

  return (
    <div className="App">
      <div className="player-container">
        <audio
          ref={audioRef}
          src={currentTrackData?.file}
          preload="metadata"
        />
        
        <div className="album-art">
          <div className="album-art-pattern"></div>
          {/* <div className="album-art-logo"></div> */}
        </div>

        <div className="track-info">
          <div className="track-name">{currentTrackData?.name}</div>
          <div className="artist-name">범람</div>
        </div>

        <div className="controls">
          <button className="control-btn prev-btn" onClick={handlePrevious}>
            <IoPlayBack />
          </button>
          <button className="play-pause-btn" onClick={handlePlayPause}>
            {isPlaying ? <IoPause  /> : <IoPlay />}
          </button>
          <button className="control-btn next-btn" onClick={handleNext}>
            <IoPlayForward />
          </button>
        </div>

        <div className="playlist">
          <div className="playlist-title"></div>
          <div className="playlist-list">
            {tracks.map((track) => {
              const isActive = track.id === currentTrack;
              return (
                <button
                  key={track.id}
                  className={`playlist-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleTrackChange(track.id)}
                >
                  <div className="playlist-left">
                    <div className="playlist-number">{String(track.id).padStart(2, '0')}</div>
                    <div className="playlist-name">{track.name}</div>
                  </div>
                  {/* <div className="playlist-right">
                    {isActive && isPlaying ? <IoPause className="playlist-icon" /> : <IoPlay className="playlist-icon" />}
                  </div> */}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
