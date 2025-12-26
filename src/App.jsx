// index.js (or main.jsx)
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import GamePortal from "./components/Main";
import Bird from "./components/Bird";
import Uno from "./components/Uno";
import TicTacToe from "./components/TTT";
import LudoGame from "./components/Ludo";


export default function App() {
  return (
    <div>
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<GamePortal />} />
      <Route path="/game1" element={<Bird />} />
      <Route path="/game2" element={<Uno />} />
      <Route path="/game3" element={<TicTacToe />} />
       <Route path="/game4" element={<LudoGame />} />

    </Routes>
  </BrowserRouter>
  </div>
);
}
