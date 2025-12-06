import { useNavigate } from 'react-router-dom';

function HomePage() {
  const navigate = useNavigate();

  const handleStartGame = () => {
    const roomId = Math.floor(Math.random() * 1000000);
    navigate(`/chat/${roomId}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-50 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-12">
          AI 脑筋急转弯
        </h1>
        <button
          onClick={handleStartGame}
          className="px-16 py-6 text-2xl font-medium text-gray-700 bg-white border-4 border-gray-700 rounded-full hover:bg-gray-50 hover:shadow-lg transition-all duration-200 transform hover:scale-105"
        >
          开始游戏
        </button>
      </div>
    </div>
  );
}

export default HomePage;
