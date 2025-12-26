
import React, { useState, useRef } from "react";

const CARD_IMAGES = {
  1: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_1.svg",
  2: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_2.svg",
  3: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_3.svg",
  4: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_4.svg",
  5: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_5.svg",
  6: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_6.svg",
};

export default function Uno() {
  const initialCards = Array.from({ length: 6 }, (_, i) => i + 1);
  const [player1Cards, setPlayer1Cards] = useState([...initialCards]);
  const [player2Cards, setPlayer2Cards] = useState([...initialCards]);
  const [middleRow, setMiddleRow] = useState(Array(6).fill(null));
  const [turn, setTurn] = useState(1);
  const [dice, setDice] = useState(null);
  const [rolling, setRolling] = useState(false);
  const [flyingCard, setFlyingCard] = useState(null);
  const [landingCard, setLandingCard] = useState(null);
  const [winner, setWinner] = useState(null);

  const cardRefs = useRef([]);
  const middleRefs = useRef([]);

  const rollDice = () => {
    if (rolling || winner) return;
    
    setRolling(true);
    let rolls = 10;
    const interval = setInterval(() => {
      const rand = Math.floor(Math.random() * 6) + 1;
      setDice(rand);
      rolls--;
      if (rolls === 0) {
        clearInterval(interval);
        setTimeout(() => {
          handleMove(rand);
          setRolling(false);
        }, 500);
      }
    }, 100);
  };

  const handleMove = (rolled) => {
    const idx = rolled - 1;
    const player = turn === 1 ? "P1" : "P2";
    const playerCards = turn === 1 ? [...player1Cards] : [...player2Cards];
    const cardNumber = playerCards[idx];
    
    if (cardNumber === null) {
      setTurn(turn === 1 ? 2 : 1);
      return;
    }

    const newMiddle = [...middleRow];

    // Animation setup
    const cardEl = cardRefs.current[idx];
    const targetEl = middleRefs.current[idx];
    const deltaX = targetEl && cardEl ? targetEl.getBoundingClientRect().left - cardEl.getBoundingClientRect().left : 0;
    const deltaY = targetEl && cardEl ? targetEl.getBoundingClientRect().top - cardEl.getBoundingClientRect().top : 0;

    setFlyingCard({ player, cardNumber, index: idx, deltaX, deltaY });

    setTimeout(() => {
      let validMove = false;
      
      if (player === "P1") {
        // Player 1 can either place in empty slot or steal from Player 2
        const stealIdx = newMiddle.findIndex(slot => slot?.player === "P2" && slot.number === cardNumber);
        if (stealIdx !== -1) {
          // Steal from Player 2
          const stolenNumber = newMiddle[stealIdx].number;
          newMiddle[stealIdx] = { player: "P1", number: cardNumber };
          playerCards[idx] = null;
          const newP2Cards = [...player2Cards];
          newP2Cards[stealIdx] = stolenNumber;
          setPlayer2Cards(newP2Cards);
          validMove = true;
        } else if (!newMiddle[idx]) {
          // Place in empty slot
          newMiddle[idx] = { player: "P1", number: cardNumber };
          playerCards[idx] = null;
          validMove = true;
        }
      } else {
        // Player 2 can either place in empty slot or steal from Player 1
        const stealIdx = newMiddle.findIndex(slot => slot?.player === "P1" && slot.number === cardNumber);
        if (stealIdx !== -1) {
          // Steal from Player 1
          const stolenNumber = newMiddle[stealIdx].number;
          newMiddle[stealIdx] = { player: "P2", number: cardNumber };
          playerCards[idx] = null;
          const newP1Cards = [...player1Cards];
          newP1Cards[stealIdx] = stolenNumber;
          setPlayer1Cards(newP1Cards);
          validMove = true;
        } else if (!newMiddle[idx]) {
          // Place in empty slot
          newMiddle[idx] = { player: "P2", number: cardNumber };
          playerCards[idx] = null;
          validMove = true;
        }
      }

      if (validMove) {
        if (player === "P1") {
          setPlayer1Cards(playerCards);
        } else {
          setPlayer2Cards(playerCards);
        }

        setMiddleRow(newMiddle);
        setLandingCard({ index: idx });
        setTimeout(() => setLandingCard(null), 300);

        // Check if game is over
        if (newMiddle.every(slot => slot !== null)) {
          const p1Count = newMiddle.filter(slot => slot.player === "P1").length;
          const p2Count = newMiddle.filter(slot => slot.player === "P2").length;
          setWinner(p1Count > p2Count ? "Player 1" : p2Count > p1Count ? "Player 2" : "Tie");
        } else {
          setTurn(turn === 1 ? 2 : 1);
        }
      } else {
        // Invalid move - switch turns
        setTurn(turn === 1 ? 2 : 1);
      }

      setFlyingCard(null);
    }, 500);
  };

  const resetGame = () => {
    setPlayer1Cards([...initialCards]);
    setPlayer2Cards([...initialCards]);
    setMiddleRow(Array(6).fill(null));
    setTurn(1);
    setDice(null);
    setWinner(null);
    setFlyingCard(null);
    setLandingCard(null);
  };

  const renderCard = (cardNumber, player, index, isFlying = false) => {
    if (cardNumber === null) return <div key={index} className="w-16 h-24"></div>;
    
    return (
      <div
        key={index}
        ref={(el) => (cardRefs.current[index] = el)}
        className={`w-16 h-24 flex items-center justify-center font-bold rounded-lg shadow-lg border-4
          ${isFlying ? "absolute z-30" : ""}
          transition-all duration-300
          ${player === "P1" ? "border-red-300" : "border-blue-300"}
        `}
        style={isFlying ? {
          backgroundImage: `url(${CARD_IMAGES[cardNumber]})`,
          backgroundSize: 'cover',
          transform: `translate(${flyingCard.deltaX}px, ${flyingCard.deltaY}px) scale(1.1)`,
          transition: "transform 0.5s cubic-bezier(0.4,0,0.2,1)",
          boxShadow: "0 15px 25px rgba(0,0,0,0.3)",
          zIndex: 50,
          borderColor: player === "P1" ? "#fca5a5" : "#93c5fd"
        } : {
          backgroundImage: `url(${CARD_IMAGES[cardNumber]})`,
          backgroundSize: 'cover',
          backgroundColor: player === "P1" ? "#fee2e2" : "#dbeafe"
        }}
      >
        <div className={`rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold
          ${player === "P1" ? "bg-red-400 text-white" : "bg-blue-400 text-white"}`}>
          {cardNumber}
        </div>
      </div>
    );
  };

  const renderMiddleSlot = (slot, index) => {
    return (
      <div
        key={index}
        ref={(el) => (middleRefs.current[index] = el)}
        className={`w-16 h-24 flex items-center justify-center rounded-lg shadow-lg border-4
          ${slot ? slot.player === "P1" ? "border-red-300" : "border-blue-300" : "border-dashed border-gray-300 bg-gray-100"}
          ${landingCard?.index === index ? "animate-bounce-card" : ""}
        `}
        style={slot ? {
          backgroundImage: `url(${CARD_IMAGES[slot.number]})`,
          backgroundSize: 'cover',
          backgroundColor: slot.player === "P1" ? "#fee2e2" : "#dbeafe"
        } : {}}
      >
        {!slot && (
          <div className="text-gray-500 font-bold text-lg">
            {index + 1}
          </div>
        )}
      </div>
    );
  };

  const p1Count = middleRow.filter(slot => slot?.player === "P1").length;
  const p2Count = middleRow.filter(slot => slot?.player === "P2").length;

  return (
    <div className="h-screen bg-green-100 flex items-center justify-center p-4">
      <div className="flex flex-col items-center gap-6 max-w-2xl w-full">
        {/* Player 1 Row with Dice */}
        <div className="flex items-center w-full justify-center">
          <div className="w-24 mr-2 flex flex-col items-center">
            <div className="text-red-500 font-bold text-lg">Player 1</div>
            <div className="text-lg font-bold">{p1Count}</div>
          </div>
          
          <button 
            onClick={rollDice}
            disabled={rolling || turn !== 1 || winner}
            className={`w-16 h-16 bg-white rounded-lg flex items-center justify-center text-2xl font-bold shadow-lg mr-4
              ${rolling ? 'bg-yellow-300 animate-pulse' : turn === 1 ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-gray-200'}
              transition-all duration-200`}
          >
            {dice || "🎲"}
          </button>
          
          <div className="flex gap-2">
            {player1Cards.map((card, i) => (
              <div key={i}>
                {renderCard(card, "P1", i, flyingCard?.player === "P1" && flyingCard?.index === i)}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center w-full justify-center">
        <div className="w-24 mr-4"></div> {/* Spacer matching player info */}
        <div className="w-16 mr-4"></div> {/* Spacer matching dice button */}
        <div className="flex gap-2">
          {middleRow.map((slot, i) => renderMiddleSlot(slot, i))}
        </div>
      </div>
        

        {/* Player 2 Row with Dice */}
        <div className="flex items-center w-full justify-center">
          <div className="w-24 mr-2 flex flex-col items-center">
            <div className="text-blue-500 font-bold text-lg">Player 2</div>
            <div className="text-lg font-bold">{p2Count}</div>
          </div>
          
          <button 
            onClick={rollDice}
            disabled={rolling || turn !== 2 || winner}
            className={`w-16 h-16 bg-white rounded-lg flex items-center justify-center text-2xl font-bold shadow-lg mr-4
              ${rolling ? 'bg-yellow-300 animate-pulse' : turn === 2 ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-gray-200'}
              transition-all duration-200`}
            >
            {dice || "🎲"}
          </button>
          
          <div className="flex gap-2">
            {player2Cards.map((card, i) => (
              <div key={i}>
                {renderCard(card, "P2", i, flyingCard?.player === "P2" && flyingCard?.index === i)}
              </div>
            ))}
          </div>
        </div>

        {/* Winner Banner */}
        {winner && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-xl text-center max-w-xs">
              <h2 className="text-2xl font-bold mb-4">
                {winner === "Tie" ? "It's a Tie!" : `${winner} Wins!`}
              </h2>
              <div className="text-lg mb-4">
                {p1Count} - {p2Count}
              </div>
              <button 
                onClick={resetGame}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold w-full"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes bounceCard {
          0% { transform: scale(1) translateY(0); }
          30% { transform: scale(1.1) translateY(-10px); }
          50% { transform: scale(0.95) translateY(5px); }
          70% { transform: scale(1.05) translateY(-5px); }
          100% { transform: scale(1) translateY(0); }
        }
        .animate-bounce-card {
          animation: bounceCard 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
}





















// // import React, { useState, useRef } from "react";

// // const CARD_IMAGES = {
// //   1: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_1.svg",
// //   2: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_2.svg",
// //   3: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_3.svg",
// //   4: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_4.svg",
// //   5: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_5.svg",
// //   6: "https://raw.githubusercontent.com/vinissimus/uno-js/master/img/cards/red_6.svg",
// // };

// // export default function App() {
// //   const initialCards = Array.from({ length: 6 }, (_, i) => i + 1);
// //   const [player1Cards, setPlayer1Cards] = useState([...initialCards]);
// //   const [player2Cards, setPlayer2Cards] = useState([...initialCards]);
// //   const [middleRow, setMiddleRow] = useState(Array(6).fill(null));
// //   const [turn, setTurn] = useState(1);
// //   const [dice, setDice] = useState(null);
// //   const [rolling, setRolling] = useState(false);
// //   const [flyingCard, setFlyingCard] = useState(null);
// //   const [landingCard, setLandingCard] = useState(null);
// //   const [gameOver, setGameOver] = useState(false);
// //   const [showDiceResult, setShowDiceResult] = useState(false);

// //   const cardRefs = useRef([]);
// //   const middleRefs = useRef([]);

// //   const rollDice = () => {
// //     if (rolling || gameOver) return;
    
// //     setRolling(true);
// //     setShowDiceResult(false);
// //     let rolls = 10;
// //     const interval = setInterval(() => {
// //       const rand = Math.floor(Math.random() * 6) + 1;
// //       setDice(rand);
// //       rolls--;
// //       if (rolls === 0) {
// //         clearInterval(interval);
// //         setTimeout(() => {
// //           setShowDiceResult(true);
// //           setTimeout(() => {
// //             handleMove(rand);
// //             setRolling(false);
// //           }, 500);
// //         }, 100);
// //       }
// //     }, 100);
// //   };

// //   const handleMove = (rolled) => {
// //     const idx = rolled - 1;
// //     const player = turn === 1 ? "P1" : "P2";
// //     const playerCards = turn === 1 ? [...player1Cards] : [...player2Cards];
// //     const cardNumber = playerCards[idx];
    
// //     if (cardNumber === null) {
// //       setTurn(turn === 1 ? 2 : 1);
// //       setDice(null);
// //       return;
// //     }

// //     const newMiddle = [...middleRow];

// //     // Animation setup
// //     const cardEl = cardRefs.current[idx];
// //     const targetEl = middleRefs.current[idx];
// //     const deltaX = targetEl && cardEl ? targetEl.getBoundingClientRect().left - cardEl.getBoundingClientRect().left : 0;
// //     const deltaY = targetEl && cardEl ? targetEl.getBoundingClientRect().top - cardEl.getBoundingClientRect().top : 0;

// //     setFlyingCard({ player, cardNumber, index: idx, deltaX, deltaY });

// //     setTimeout(() => {
// //       let validMove = false;
      
// //       if (player === "P1") {
// //         // Player 1 can either place in empty slot or steal from Player 2
// //         const stealIdx = newMiddle.findIndex(slot => slot?.player === "P2" && slot.number === cardNumber);
// //         if (stealIdx !== -1) {
// //           // Steal from Player 2
// //           const stolenNumber = newMiddle[stealIdx].number;
// //           newMiddle[stealIdx] = { player: "P1", number: cardNumber };
// //           playerCards[idx] = null;
// //           const newP2Cards = [...player2Cards];
// //           newP2Cards[stealIdx] = stolenNumber;
// //           setPlayer2Cards(newP2Cards);
// //           validMove = true;
// //         } else if (!newMiddle[idx]) {
// //           // Place in empty slot
// //           newMiddle[idx] = { player: "P1", number: cardNumber };
// //           playerCards[idx] = null;
// //           validMove = true;
// //         }
// //       } else {
// //         // Player 2 can either place in empty slot or steal from Player 1
// //         const stealIdx = newMiddle.findIndex(slot => slot?.player === "P1" && slot.number === cardNumber);
// //         if (stealIdx !== -1) {
// //           // Steal from Player 1
// //           const stolenNumber = newMiddle[stealIdx].number;
// //           newMiddle[stealIdx] = { player: "P2", number: cardNumber };
// //           playerCards[idx] = null;
// //           const newP1Cards = [...player1Cards];
// //           newP1Cards[stealIdx] = stolenNumber;
// //           setPlayer1Cards(newP1Cards);
// //           validMove = true;
// //         } else if (!newMiddle[idx]) {
// //           // Place in empty slot
// //           newMiddle[idx] = { player: "P2", number: cardNumber };
// //           playerCards[idx] = null;
// //           validMove = true;
// //         }
// //       }

// //       if (validMove) {
// //         if (player === "P1") {
// //           setPlayer1Cards(playerCards);
// //         } else {
// //           setPlayer2Cards(playerCards);
// //         }

// //         setMiddleRow(newMiddle);
// //         setLandingCard({ index: idx });
// //         setTimeout(() => setLandingCard(null), 300);

// //         // Check if game is over
// //         if (newMiddle.every(slot => slot !== null)) {
// //           setGameOver(true);
// //         } else {
// //           setTurn(turn === 1 ? 2 : 1);
// //         }
// //       } else {
// //         // Invalid move - switch turns
// //         setTurn(turn === 1 ? 2 : 1);
// //       }

// //       setFlyingCard(null);
// //       setDice(null);
// //     }, 500);
// //   };

// //   const resetGame = () => {
// //     setPlayer1Cards([...initialCards]);
// //     setPlayer2Cards([...initialCards]);
// //     setMiddleRow(Array(6).fill(null));
// //     setTurn(1);
// //     setDice(null);
// //     setGameOver(false);
// //     setFlyingCard(null);
// //     setLandingCard(null);
// //     setShowDiceResult(false);
// //   };

// //   const renderCard = (cardNumber, player, index, isFlying = false) => {
// //     if (cardNumber === null) return <div key={index} className="w-16 h-24"></div>;
    
// //     return (
// //       <div
// //         key={index}
// //         ref={(el) => (cardRefs.current[index] = el)}
// //         className={`w-16 h-24 flex items-center justify-center font-bold rounded-lg shadow-lg border-4
// //           ${isFlying ? "absolute z-30" : ""}
// //           transition-all duration-300
// //           ${player === "P1" ? "border-red-300" : "border-blue-300"}
// //         `}
// //         style={isFlying ? {
// //           backgroundImage: `url(${CARD_IMAGES[cardNumber]})`,
// //           backgroundSize: 'cover',
// //           transform: `translate(${flyingCard.deltaX}px, ${flyingCard.deltaY}px) scale(1.1)`,
// //           transition: "transform 0.5s cubic-bezier(0.4,0,0.2,1)",
// //           boxShadow: "0 15px 25px rgba(0,0,0,0.3)",
// //           zIndex: 50,
// //           borderColor: player === "P1" ? "#fca5a5" : "#93c5fd"
// //         } : {
// //           backgroundImage: `url(${CARD_IMAGES[cardNumber]})`,
// //           backgroundSize: 'cover',
// //           backgroundColor: player === "P1" ? "#fee2e2" : "#dbeafe"
// //         }}
// //       >
// //         <div className={`rounded-full w-8 h-8 flex items-center justify-center text-lg font-bold
// //           ${player === "P1" ? "bg-red-400 text-white" : "bg-blue-400 text-white"}`}>
// //           {cardNumber}
// //         </div>
// //       </div>
// //     );
// //   };

// //   const renderMiddleSlot = (slot, index) => {
// //     return (
// //       <div
// //         key={index}
// //         ref={(el) => (middleRefs.current[index] = el)}
// //         className={`w-16 h-24 flex items-center justify-center rounded-lg shadow-lg border-4
// //           ${slot ? slot.player === "P1" ? "border-red-300" : "border-blue-300" : "border-dashed border-gray-300 bg-gray-100"}
// //           ${landingCard?.index === index ? "animate-bounce-card" : ""}
// //         `}
// //         style={slot ? {
// //           backgroundImage: `url(${CARD_IMAGES[slot.number]})`,
// //           backgroundSize: 'cover',
// //           backgroundColor: slot.player === "P1" ? "#fee2e2" : "#dbeafe"
// //         } : {}}
// //       >
// //         {!slot && (
// //           <div className="text-gray-500 font-bold text-lg">
// //             {index + 1}
// //           </div>
// //         )}
// //       </div>
// //     );
// //   };

// //   return (
// //     <div className="h-screen bg-green-100 flex items-center justify-center p-4">
// //       <div className="flex flex-col items-center gap-6 max-w-2xl w-full">
// //         {/* Player 1 Row with Dice */}
// //         <div className="flex items-center w-full justify-center">
// //           <button 
// //             onClick={rollDice}
// //             disabled={rolling || turn !== 1 || gameOver}
// //             className={`w-16 h-16 bg-white rounded-lg flex items-center justify-center text-2xl font-bold shadow-lg mr-4
// //               ${rolling ? 'bg-yellow-300 animate-pulse' : turn === 1 ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-gray-200'}
// //               transition-all duration-200`}
// //           >
// //             {(turn === 1 && (showDiceResult || rolling)) ? dice : turn === 1 ? "🎲" : ""}
// //           </button>
          
// //           <div className="flex gap-2">
// //             {player1Cards.map((card, i) => (
// //               <div key={i}>
// //                 {renderCard(card, "P1", i, flyingCard?.player === "P1" && flyingCard?.index === i)}
// //               </div>
// //             ))}
// //           </div>
// //         </div>

// //         {/* Middle Battle Zone */}
// //         <div className="flex gap-2">
// //           {middleRow.map((slot, i) => renderMiddleSlot(slot, i))}
// //         </div>

// //         {/* Player 2 Row with Dice */}
// //         <div className="flex items-center w-full justify-center">
// //           <button 
// //             onClick={rollDice}
// //             disabled={rolling || turn !== 2 || gameOver}
// //             className={`w-16 h-16 bg-white rounded-lg flex items-center justify-center text-2xl font-bold shadow-lg mr-4
// //               ${rolling ? 'bg-yellow-300 animate-pulse' : turn === 2 ? 'bg-yellow-400 hover:bg-yellow-500' : 'bg-gray-200'}
// //               transition-all duration-200`}
// //             >
// //             {(turn === 2 && (showDiceResult || rolling)) ? dice : turn === 2 ? "🎲" : ""}
// //           </button>
          
// //           <div className="flex gap-2">
// //             {player2Cards.map((card, i) => (
// //               <div key={i}>
// //                 {renderCard(card, "P2", i, flyingCard?.player === "P2" && flyingCard?.index === i)}
// //               </div>
// //             ))}
// //           </div>
// //         </div>

// //         {/* Game Over Modal */}
// //         {gameOver && (
// //           <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
// //             <div className="bg-white p-6 rounded-xl text-center max-w-xs">
// //               <h2 className="text-2xl font-bold mb-4">Game Over!</h2>
// //               <button 
// //                 onClick={resetGame}
// //                 className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold w-full"
// //               >
// //                 Play Again
// //               </button>
// //             </div>
// //           </div>
// //         )}
// //       </div>

// //       <style>{`
// //         @keyframes bounceCard {
// //           0% { transform: scale(1) translateY(0); }
// //           30% { transform: scale(1.1) translateY(-10px); }
// //           50% { transform: scale(0.95) translateY(5px); }
// //           70% { transform: scale(1.05) translateY(-5px); }
// //           100% { transform: scale(1) translateY(0); }
// //         }
// //         .animate-bounce-card {
// //           animation: bounceCard 0.4s ease-out forwards;
// //         }
// //       `}</style>
// //     </div>
// //   );
// // }
