import React, { useState, useMemo, useRef, useEffect } from "react";

/** CONFIG **/
const CONFIG = {
  cell: 26,
  colors: {
    RED: "#ef4444",
    GREEN: "#22c55e",
    YELLOW: "#eab308",
    BLUE: "#3b82f6",
    TRACK: "#f3f4f6",
    SAFE: "#fef9c3",
    BG: "#ffffff",
    TEXT: "#111827",
  },
};

const PLAYERS = ["RED","YELLOW","BLUE","GREEN"];
const SAFE_INDICES = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
const START_INDEX = { RED:0,YELLOW:13,BLUE:26,GREEN:39 };
const HOME_PATH = {
  RED: [[2,7],[3,7],[4,7],[5,7],[6,7],[7,7]],
  YELLOW:[[7,12],[7,11],[7,10],[7,9],[7,8],[7,7]],
  BLUE:[[12,7],[11,7],[10,7],[9,7],[8,7],[7,7]],
  GREEN:[[7,2],[7,3],[7,4],[7,5],[7,6],[7,7]]
};
const YARD_SPOTS = {
  RED:[[2,2],[2,4],[4,2],[4,4]],
  YELLOW:[[2,10],[2,12],[4,10],[4,12]],
  BLUE:[[10,10],[10,12],[12,10],[12,12]],
  GREEN:[[10,2],[10,4],[12,2],[12,4]]
};

function buildRing(){
  const ring=[];
  for(let c=1;c<=13;c++) ring.push([1,c]);
  for(let r=2;r<=13;r++) ring.push([r,13]);
  for(let c=12;c>=1;c--) ring.push([13,c]);
  for(let r=12;r>=2;r--) ring.push([r,1]);
  ring.splice(0,0,[1,0]);
  ring.splice(14,0,[0,13]);
  ring.splice(28,0,[13,14]);
  ring.splice(42,0,[14,1]);
  return ring.slice(0,52);
}
const RING=buildRing();

function makeInitialPlayer(name){
  return {name,tokens:new Array(4).fill(0).map((_,i)=>({id:i,steps:0,pos:-1,home:0,inYard:true}))};
}

function modulo52(x){ return ((x%52)+52)%52; }

export default function LudoGame(){
  const [activePlayers,setActivePlayers]=useState([...PLAYERS]);
  const [players,setPlayers]=useState({
    RED:makeInitialPlayer("RED"),
    YELLOW:makeInitialPlayer("YELLOW"),
    BLUE:makeInitialPlayer("BLUE"),
    GREEN:makeInitialPlayer("GREEN")
  });
  const [turn,setTurn]=useState("RED");
  const [roll,setRoll]=useState(null);
  const [winner,setWinner]=useState(null);
  const [log,setLog]=useState([]);
  const logRef = useRef();

  const nextTurn = (extra=false)=>{
    if(winner) return;
    if(extra) return;
    const idx = activePlayers.indexOf(turn);
    const next = activePlayers[(idx+1)%activePlayers.length];
    setTurn(next);
    setRoll(null);
  }

  const rollDice = ()=>{
    if(roll!==null||winner) return;
    const finalRoll = Math.floor(Math.random()*6)+1;
    let count=0;
    const interval=setInterval(()=>{
      setRoll(Math.floor(Math.random()*6)+1);
      count++;
      if(count>=10){
        clearInterval(interval);
        setRoll(finalRoll);
      }
    },50);
  }

  const allHome = (p)=>p.tokens.every(t=>t.home===6);

  const moveToken = (token)=>{
    if(roll===null||winner) return;
    setPlayers(prev=>{
      const me={...prev[turn], tokens:prev[turn].tokens.map(t=>({...t}))};
      const others={...prev};
      others[turn]=me;
      const t = me.tokens[token.id];

      if(t.inYard){
        if(roll!==6) return prev;
        t.inYard=false; t.steps=0; t.pos=START_INDEX[turn];
      } else if(t.steps>=52){
        if(t.home+roll>6) return prev;
        t.home += roll;
      } else {
        const totalSteps = t.steps + roll;
        if(totalSteps < 52){
          t.steps = totalSteps;
          t.pos = modulo52(START_INDEX[turn]+t.steps);
        } else {
          const overflow = totalSteps - 52;
          if(overflow>5) return prev;
          t.steps = 52;
          t.pos = -1;
          t.home = overflow+1;
        }
      }

      // Capture
      if(t.pos>=0 && !SAFE_INDICES.has(t.pos)){
        for(const pk of activePlayers){
          if(pk===turn) continue;
          const opp=others[pk];
          opp.tokens.forEach(ot=>{
            if(ot.pos===t.pos){
              ot.pos=-1; ot.inYard=true; ot.steps=0; ot.home=0;
              setLog(l=>[`${turn} captured ${pk}'s token`,...l]);
            }
          })
        }
      }

      if(allHome(me)) setWinner(turn);
      return others;
    });

    const extra = roll===6;
    setRoll(null);
    if(!winner) nextTurn(extra);
  }

  const togglePlayer = (pk)=>{
    setActivePlayers(prev=>{
      let next = prev.includes(pk)? prev.filter(p=>p!==pk): [...prev,pk];
      if(next.length===0) next=[pk];
      if(!next.includes(turn)) setTurn(next[0]);
      return next;
    })
  }

  const tokenCoord = (p,t)=>{
    if(t.inYard) return YARD_SPOTS[p][t.id];
    if(t.home>0) return HOME_PATH[p][t.home-1];
    return RING[modulo52(START_INDEX[p]+t.steps)];
  }

  const boardCellSize = CONFIG.cell;
  const gridPx = 15*boardCellSize;

  const tokensToDraw = useMemo(()=>{
    const out=[];
    for(const pk of activePlayers){
      const pl = players[pk];
      pl.tokens.forEach(tok=>{
        const [r,c]=tokenCoord(pk,tok);
        const x=c*boardCellSize;
        const y=r*boardCellSize;
        out.push({
          key: pk+tok.id, x,y, color: CONFIG.colors[pk],
          onClick: ()=>moveToken(tok),
          highlight: pk===turn && (tok.inYard||roll!==null)
        })
      })
    }
    return out;
  },[players,activePlayers,turn,roll]);

  useEffect(()=>{
    if(logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  },[log]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 p-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-[1fr_320px] gap-6">
        {/* Board */}
        <div className="bg-white rounded-2xl shadow p-4">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-semibold">Ludo — React + Tailwind</h1>
            <div className="text-sm">Turn: <span className="font-semibold" style={{color: CONFIG.colors[turn]}}>{turn}</span></div>
          </div>

          <div className="relative mx-auto" style={{width:gridPx,height:gridPx}}>
            {/* Grid */}
            <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(15, ${boardCellSize}px)`, gridTemplateRows: `repeat(15, ${boardCellSize}px)` }}>
              {Array.from({ length: 15*15 }).map((_,i)=>(<div key={i} className="border border-gray-200" />))}
            </div>

            {/* Yards */}
            <div className="absolute" style={{ left: boardCellSize, top: boardCellSize, width: boardCellSize*5, height: boardCellSize*5, background: CONFIG.colors.RED, borderRadius:12 }} />
            <div className="absolute" style={{ right: boardCellSize, top: boardCellSize, width: boardCellSize*5, height: boardCellSize*5, background: CONFIG.colors.YELLOW, borderRadius:12 }} />
            <div className="absolute" style={{ left: boardCellSize, bottom: boardCellSize, width: boardCellSize*5, height: boardCellSize*5, background: CONFIG.colors.GREEN, borderRadius:12 }} />
            <div className="absolute" style={{ right: boardCellSize, bottom: boardCellSize, width: boardCellSize*5, height: boardCellSize*5, background: CONFIG.colors.BLUE, borderRadius:12 }} />

            {/* Center */}
            <div className="absolute left-1/2 top-1/2" style={{ width:0,height:0, transform:"translate(-50%,-50%)"}}>
              <div className="absolute" style={{ width:boardCellSize*3,height:boardCellSize*3,left:-boardCellSize*1.5,top:-boardCellSize*1.5,clipPath:"polygon(50% 0, 100% 50%, 50% 100%, 0 50%)", background:CONFIG.colors.TRACK }} />
            </div>

            {/* Ring */}
            {RING.map(([r,c],idx)=>(
              <div key={idx} className="absolute" style={{ left:c*boardCellSize, top:r*boardCellSize, width:boardCellSize, height:boardCellSize, background: SAFE_INDICES.has(idx)? CONFIG.colors.SAFE : CONFIG.colors.TRACK, border:"1px solid #e5e7eb" }} />
            ))}

            {/* Home paths */}
            {Object.entries(HOME_PATH).map(([pk,coords])=>coords.map(([r,c],i)=>(
              <div key={pk+"-h"+i} className="absolute" style={{ left:c*boardCellSize, top:r*boardCellSize, width:boardCellSize, height:boardCellSize, background:i===5?"#fde68a":"#fff7ed", border:"1px solid #f3f4f6" }} />
            )))}

            {/* Tokens */}
            {tokensToDraw.map(t=>(
              <button key={t.key} onClick={t.onClick} className={`absolute rounded-full shadow transition transform hover:scale-110 active:scale-95 ${t.highlight?"ring-4 ring-yellow-400":""}`} style={{ left:t.x+4, top:t.y+4, width:boardCellSize-8, height:boardCellSize-8, background:t.color, border:"2px solid white" }} />
            ))}
          </div>

          {/* Dice & Winner */}
          <div className="mt-4 flex items-center gap-3">
            <button onClick={rollDice} disabled={roll!==null || winner!==null} className="px-4 py-2 rounded-xl bg-gray-900 text-white disabled:opacity-40">{roll?`Rolled: ${roll}`:"Roll Dice"}</button>
            {winner && <div className="ml-2 text-lg">Winner: <span className="font-semibold" style={{color: CONFIG.colors[winner]}}>{winner}</span></div>}
          </div>
        </div>

        {/* Sidebar */}
        <div className="bg-white rounded-2xl shadow p-4 space-y-4">
          <h2 className="text-xl font-semibold">Players</h2>
          <div className="grid grid-cols-2 gap-2">
            {PLAYERS.map(pk=>(
              <label key={pk} className={`flex items-center gap-2 rounded-xl border px-3 py-2 cursor-pointer ${activePlayers.includes(pk)?"bg-gray-50 border-gray-300":"opacity-60"}`}>
                <input type="checkbox" checked={activePlayers.includes(pk)} onChange={()=>togglePlayer(pk)} />
                <span className="inline-flex items-center gap-2"><span className="inline-block w-3 h-3 rounded-full" style={{background: CONFIG.colors[pk]}} /> {pk}</span>
              </label>
            ))}
          </div>

          <div className="pt-2 border-t">
            <h3 className="font-medium mb-2">How to play</h3>
            <ul className="list-disc ml-5 text-sm space-y-1 text-gray-700">
              <li>Click <b>Roll Dice</b>. If you roll a 6, click one of your tokens to bring it out.</li>
              <li>Otherwise, click a token to move it by the rolled number.</li>
              <li>Land on opponents to capture (stars are safe).</li>
              <li>Exact roll needed to finish. Roll 6 for an extra turn.</li>
            </ul>
          </div>

          <div className="pt-2 border-t">
            <h3 className="font-medium mb-2">Game Log</h3>
            <div ref={logRef} className="h-40 overflow-auto text-sm bg-gray-50 rounded-xl p-2 border">
              {log.length===0 && <div className="text-gray-400">No events yet…</div>}
              {log.map((l,i)=>(<div key={i}>• {l}</div>))}
            </div>
          </div>

          <div className="pt-2 border-t">
            <button onClick={()=>window.location.reload()} className="w-full py-2 rounded-xl bg-gray-900 text-white">Reset Game</button>
          </div>
        </div>
      </div>
    </div>
  );
}
