import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function GamePortal() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");

  const games = [
    { id: 1, name: "Flappy Bird", image: "/flappy1.jpg", path: "/game1" },
    { id: 2, name: "UNO Dice Battle", image: "/unodie.jpg", path: "/game2" },
    { id: 3, name: "TicTacToe", image: "/tictactoe.jpg", path: "/game3" },
  ];

  const filteredGames = games.filter((game) =>
    game.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && filteredGames.length > 0) {
      navigate(filteredGames[0].path);
    }
  };

  return (
    <div className="min-h-screen flex flex-col  text-white bg-[#AC1616]">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 sm:px-10 py-5 bg-[#9B1414] shadow-md shadow-white/30">
  {/* Logo / Title */}
  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
    🎮 Game Piece
  </h1>

  {/* Menu Items */}
  <ul className="flex flex-row gap-2 sm:gap-8 text-sm sm:text-lg font-medium">
    <li
      className="cursor-pointer hover:text-gray-200 transition duration-200"
      onClick={() => navigate('/game1')}
    >
      Flappy Bird
    </li>
    <li
      className="cursor-pointer hover:text-gray-200 transition duration-200"
      onClick={() => navigate('/game2')}
    >
      Uno Dice Battle
    </li>
    <li
      className="cursor-pointer hover:text-gray-200 transition duration-200"
      onClick={() => navigate('/game3')}
    >
      TicTacToe
    </li>
  </ul>
</nav>



      {/* Search bar */}
      <div className="flex justify-center mt-6 sm:mt-10 px-4">
        <input
          type="text"
          placeholder="Search games..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyDown={handleKeyDown}
          className="px-4 sm:px-6 py-3 w-full max-w-xs sm:max-w-md rounded-full bg-[#2B2B2B] text-white placeholder-gray-400 border border-white/20 shadow-md focus:outline-none focus:ring-4 focus:ring-[#d94848]/60 transition"
        />
      </div>

      {/* Game Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-10 mt-10 sm:mt-14 px-4 sm:px-8 max-w-6xl mx-auto w-full">
        {filteredGames.length > 0 ? (
          filteredGames.map((game) => (
            <div
              key={game.id}
              className="cursor-pointer rounded-xl overflow-hidden bg-[#2B2B2B] 
                transform hover:-translate-y-1 transition duration-200 
                shadow-md hover:shadow-lg hover:shadow-white/80"
              onClick={() => navigate(game.path)}
            >
              <img
                src={game.image}
                alt={game.name}
                className="w-full h-48 sm:h-56 object-cover"
              />
              <div className="px-4 sm:px-5 py-3 sm:py-4">
                <h2 className="text-lg font-bold text-white">{game.name}</h2>
                <p className="text-sm text-gray-300 mt-1">
                  Tap to start playing 🎉
                </p>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center col-span-full text-gray-200 text-lg">
            😢 No games found
          </p>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-16 sm:mt-40 py-6 bg-[#AC1616] shadow-inner shadow-white/20 text-center text-sm text-gray-100 border-t border-white/20">
        <p>© 2025 Game Piece — Play. Compete. Enjoy.</p>
      </footer>
    </div>
  );
}
