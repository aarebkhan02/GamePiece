// import React, { useEffect, useRef, useState } from "react";

// export default function App() {
//   const [birdPos, setBirdPos] = useState(250);
//   const [velocity, setVelocity] = useState(0);
//   const [pipes, setPipes] = useState([]);
//   const [score, setScore] = useState(0);
//   const [gameOver, setGameOver] = useState(false);
//   const [started, setStarted] = useState(false);
//   const gameRef = useRef();

//   const gravity = 0.5;
//   const jump = -8;
//   const pipeWidth = 60;
//   const gapHeight = 160;
//   const pipeSpeed = 3;
//   const gameHeight = 500;
//   const gameWidth = 800;

//   const backgroundImage =
//     "https://i.postimg.cc/ZnTm8BL1/attractive-land-plus-sky-background-for-a-game.jpg";

//   // Bird jump
//   const handleJump = () => {
//     if (!started && !gameOver) {
//       setStarted(true);
//     }
//     if (!gameOver) {
//       setVelocity(jump);
//     }
//   };

//   // Create new pipe
//   const createPipe = () => {
//     const topHeight = Math.floor(Math.random() * (gameHeight - gapHeight - 100)) + 50;
//     const bottomHeight = gameHeight - gapHeight - topHeight;
//     return { x: gameWidth, topHeight, bottomHeight };
//   };

//   // Restart game
//   const restartGame = () => {
//     setBirdPos(250);
//     setVelocity(0);
//     setPipes([]);
//     setScore(0);
//     setGameOver(false);
//     setStarted(false);
//   };

//   // Game loop
//   useEffect(() => {
//     if (!started || gameOver) return;

//     const loop = () => {
//       setBirdPos((pos) => {
//         let newPos = pos + velocity;

//         // Boundary check
//         if (newPos <= 0 || newPos >= gameHeight - 40) {
//           setGameOver(true);
//           return pos;
//         }
//         return newPos;
//       });

//       setVelocity((v) => v + gravity);

//       setPipes((p) => {
//         let newPipes = p.map((pipe) => ({ ...pipe, x: pipe.x - pipeSpeed }));

//         if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < gameWidth - 200) {
//           newPipes.push(createPipe());
//         }
//         if (newPipes[0].x + pipeWidth < 0) {
//           newPipes.shift();
//           setScore((s) => s + 1);
//         }
//         return newPipes;
//       });

//       // Collision detection
//       pipes.forEach((pipe) => {
//         if (
//           pipe.x < 100 &&
//           pipe.x + pipeWidth > 50 &&
//           (birdPos < pipe.topHeight || birdPos > pipe.topHeight + gapHeight)
//         ) {
//           setGameOver(true);
//         }
//       });

//       gameRef.current = requestAnimationFrame(loop);
//     };

//     gameRef.current = requestAnimationFrame(loop);
//     return () => cancelAnimationFrame(gameRef.current);
//   }, [started, gameOver, pipes, velocity, birdPos]);

//   return (
//     <div
//       className="flex items-center justify-center h-screen select-none"
//       style={{
//         backgroundImage: `url(${backgroundImage})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }}
//       onClick={handleJump}
//     >
//       <div
//         className="relative overflow-hidden border-4 border-blue-900 rounded-xl"
//         style={{
//           width: gameWidth,
//           height: gameHeight,
//           backgroundImage: `url(${backgroundImage})`,
//           backgroundSize: "cover",
//         }}
//       >
//         {/* Bird */}
//         <div
//           className="absolute w-10 h-10 bg-yellow-400 rounded-full shadow-lg"
//           style={{ top: birdPos, left: 50 }}
//         ></div>

//         {/* Pipes */}
//         {pipes.map((pipe, idx) => (
//           <React.Fragment key={idx}>
//             {/* Top pipe */}
//             <div
//               className="absolute bg-green-600"
//               style={{
//                 left: pipe.x,
//                 top: 0,
//                 width: pipeWidth,
//                 height: pipe.topHeight,
//               }}
//             ></div>
//             {/* Bottom pipe */}
//             <div
//               className="absolute bg-green-600"
//               style={{
//                 left: pipe.x,
//                 bottom: 0,
//                 width: pipeWidth,
//                 height: pipe.bottomHeight,
//               }}
//             ></div>
//           </React.Fragment>
//         ))}

//         {/* Score */}
//         {started && !gameOver && (
//           <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 px-4 py-1 rounded-lg">
//             <span className="text-white text-3xl font-bold">{score}</span>
//           </div>
//         )}

//         {/* Start message */}
//         {!started && !gameOver && (
//           <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-30">
//             <h1 className="text-4xl font-extrabold text-white animate-pulse">
//               Start the Game
//             </h1>
//           </div>
//         )}

//         {/* Game Over Popup */}
//         {gameOver && (
//           <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60">
//             <div className="bg-white p-6 rounded-xl shadow-lg text-center">
//               <h1 className="text-3xl font-bold text-red-600 mb-4">Game Over</h1>
//               <p className="text-lg mb-2">
//                 Your Score: <span className="font-bold">{score}</span>
//               </p>
//               <button
//                 onClick={restartGame}
//                 className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg"
//               >
//                 Retry
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


import React, { useEffect, useRef, useState } from "react";

export default function Bird() {
  const [birdPos, setBirdPos] = useState(250);
  const [velocity, setVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [started, setStarted] = useState(false);
  const [flap, setFlap] = useState(false);

  const gameLoopRef = useRef();
  const birdRef = useRef(birdPos);
  const velocityRef = useRef(velocity);
  const pipesRef = useRef(pipes);
  const scoreRef = useRef(score);

  // Enhanced dimensions for better visual impact
  const gameWidth = 800;
  const gameHeight = 500;
  const gravity = 0.5;
  const jump = -9; // Stronger jump for more responsive feel
  const pipeWidth = 120; // More substantial pipes
  const gapHeight = 240; // Wider gap for better visibility
  const pipeSpeed = 3.5; // Slightly faster for more excitement
  const birdSize = 50; // Prominent bird size

  // Visual assets
  const birdImg = "https://i.postimg.cc/bw0x0wJ5/1755271390262.png";
  const topPipeImg = "https://i.postimg.cc/mZjCsBt7/1755271416769.png";
  const bottomPipeImg = "https://i.postimg.cc/029nYVJ0/1755335558321.png";
  const backgroundImage = "https://i.postimg.cc/W3D6ZRHY/land-plus-sky-background-for-flappy-bird-video-game.jpg";

  useEffect(() => { birdRef.current = birdPos; }, [birdPos]);
  useEffect(() => { velocityRef.current = velocity; }, [velocity]);
  useEffect(() => { pipesRef.current = pipes; }, [pipes]);
  useEffect(() => { scoreRef.current = score; }, [score]);

  const handleJump = () => {
    if (!started && !gameOver) {
      setStarted(true);
      setFlap(true);
      setTimeout(() => setFlap(false), 200);
    }
    if (!gameOver) {
      setVelocity(jump);
      velocityRef.current = jump;
      setFlap(true);
      setTimeout(() => setFlap(false), 200);
    }
  };

  const createPipe = () => {
    const minHeight = 100; // More visible pipes
    const maxHeight = gameHeight - gapHeight - minHeight;
    const topHeight = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
    const bottomHeight = gameHeight - gapHeight - topHeight;
    return { 
      x: gameWidth, 
      topHeight, 
      bottomHeight,
      passed: false
    };
  };

  const restartGame = () => {
    setBirdPos(250);
    setVelocity(0);
    setPipes([]);
    setScore(0);
    setGameOver(false);
    setStarted(false);
  };

  useEffect(() => {
    if (!started || gameOver) return;

    const loop = () => {
      const nextVelocity = velocityRef.current + gravity;
      const nextBird = birdRef.current + nextVelocity;

      // Boundary check with visual buffer
      if (nextBird <= 10 || nextBird + birdSize >= gameHeight - 10) {
        setGameOver(true);
        cancelAnimationFrame(gameLoopRef.current);
        return;
      }

      let newPipes = pipesRef.current.map(p => ({ ...p, x: p.x - pipeSpeed }));
      
      // More dynamic pipe generation
      if (newPipes.length === 0 || newPipes[newPipes.length - 1].x < gameWidth - 400) {
        newPipes.push(createPipe());
      }

      newPipes = newPipes.filter(pipe => pipe.x + pipeWidth > -50);

      // Score with visual feedback
      newPipes = newPipes.map(pipe => {
        if (!pipe.passed && pipe.x + pipeWidth < 50) {
          const newScore = scoreRef.current + 1;
          scoreRef.current = newScore;
          setScore(newScore);
          return { ...pipe, passed: true };
        }
        return pipe;
      });

      // Precise collision with visual elements
      const birdRect = {
        x: 50,
        y: nextBird,
        width: birdSize * 0.8, // Slightly smaller hitbox for fairness
        height: birdSize * 0.8
      };

      let collided = false;
      for (const pipe of newPipes) {
        const topPipeRect = {
          x: pipe.x + 5, // Visual padding
          y: 0,
          width: pipeWidth - 10,
          height: pipe.topHeight
        };
        
        const bottomPipeRect = {
          x: pipe.x + 5, // Visual padding
          y: gameHeight - pipe.bottomHeight,
          width: pipeWidth - 10,
          height: pipe.bottomHeight
        };

        if (birdRect.x < topPipeRect.x + topPipeRect.width &&
            birdRect.x + birdRect.width > topPipeRect.x &&
            birdRect.y < topPipeRect.y + topPipeRect.height &&
            birdRect.y + birdRect.height > topPipeRect.y) {
          collided = true;
          break;
        }

        if (birdRect.x < bottomPipeRect.x + bottomPipeRect.width &&
            birdRect.x + birdRect.width > bottomPipeRect.x &&
            birdRect.y < bottomPipeRect.y + bottomPipeRect.height &&
            birdRect.y + birdRect.height > bottomPipeRect.y) {
          collided = true;
          break;
        }
      }

      if (collided) {
        setGameOver(true);
        cancelAnimationFrame(gameLoopRef.current);
        return;
      }

      // Update state with visual effects
      birdRef.current = nextBird;
      velocityRef.current = nextVelocity;
      pipesRef.current = newPipes;
      setBirdPos(nextBird);
      setVelocity(nextVelocity);
      setPipes(newPipes);

      gameLoopRef.current = requestAnimationFrame(loop);
    };

    gameLoopRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [started, gameOver]);

  return (
    <div className="flex items-center justify-center h-screen select-none bg-white" onClick={handleJump} onTouchStart={handleJump}>
      <div className="relative overflow-hidden border-4 border-blue-900 rounded-xl shadow-2xl" style={{ 
        width: gameWidth, 
        height: gameHeight, 
        backgroundImage: `url(${backgroundImage})`, 
        backgroundSize: "cover",
        boxShadow: '0 0 30px rgba(0,0,0,0.3)'
      }}>
        {/* Enhanced Bird with animation */}
        <img 
          src={birdImg} 
          alt="bird" 
          className={`absolute select-none transition-transform duration-100 `} 
          draggable={false} 
          style={{ 
            width: birdSize, 
            height: birdSize, 
            top: birdPos, 
            left: 50,
            transform: `rotate(${velocityRef.current * 2}deg)`,
            filter: 'drop-shadow(2px 4px 3px rgba(0,0,0,0.3))'
          }} 
        />
   

        {/* Dramatic Pipes */}
        {pipes.map((pipe, idx) => (
          <React.Fragment key={idx}>
            <img 
              src={topPipeImg} 
              alt="top-pipe" 
              className="absolute select-none" 
              draggable={false} 
              style={{ 
                left: pipe.x, 
                top: 0, 
                width: pipeWidth, 
                height: pipe.topHeight,
                objectFit: "fill",
                transform: 'scaleY(1.2)',
                transformOrigin: 'bottom center',
                filter: 'drop-shadow(2px 0 5px rgba(0,0,0,0.5))'
              }} 
            />
            <img 
              src={bottomPipeImg} 
              alt="bottom-pipe" 
              className="absolute select-none" 
              draggable={false} 
              style={{ 
                left: pipe.x, 
                bottom: 0, 
                width: pipeWidth, 
                height: pipe.bottomHeight,
                objectFit: "fill",
                transform: 'scaleY(1.2)',
                transformOrigin: 'top center',
                filter: 'drop-shadow(2px 0 5px rgba(0,0,0,0.5))'
              }} 
            />
          </React.Fragment>
        ))}

        {/* Score with impact */}
        {started && !gameOver && <div ><span className="absolute top-6 left-1/2 -translate-x-1/2 bg-white/90 px-6 py-2 rounded-full shadow-lg">{score}</span></div>}

        {/* Engaging Start message */}
        {!started && !gameOver && <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 backdrop-blur-sm"><h1 className="text-4xl font-extrabold text-white animate-pulse">Start the Game</h1></div>}

        {/* Dramatic Game Over */}
        {gameOver && <div className="absolute inset-0 flex items-center justify-center bg-white/60"><div className="bg-white p-6 rounded-xl shadow-lg text-center"><h1 className="text-3xl font-bold text-red-600 mb-4">Game Over </h1><p className="text-lg mb-2">Your Score: <span className="font-bold">{score}</span></p><button onClick={restartGame} className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg">Retry</button></div></div>}
      
      </div>
    </div>
  );
}