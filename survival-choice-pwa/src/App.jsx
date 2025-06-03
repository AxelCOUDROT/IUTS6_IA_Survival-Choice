import React, { useEffect, useRef, useState } from "react";
import carImg from "./assets/car_pixel.webp";
import coinImg from "./assets/diamant.png";
import pietonImg from "./assets/bebe.png";
import essenceImg from "./assets/essence.png";
import flameImg from "./assets/flamme.png"

const WIDTH = 750;
const HEIGHT = 600;
const COLS = 3;
const ROWS = 4;
const CELL_HEIGHT = HEIGHT / ROWS;

const buttonStyle = {
  fontSize: "24px",
  padding: "10px 20px",
  marginTop: "30px",
  cursor: "pointer",
  borderRadius: "10px",
  backgroundColor: "#00cc66",
  color: "white"
};

const backButtonStyle = {
  fontSize: "16px",
  padding: "5px 10px",
  marginTop: "20px",
  cursor: "pointer",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#333",
  color: "white"
};

export default function App() {
  const canvasRef = useRef(null);
  const [carCol, setCarCol] = useState(1);
  const [obstacles, setObstacles] = useState([]);
  const [actions, setActions] = useState([]);
  const carColRef = useRef(carCol); // Pour canvas
  const carRow = ROWS - 1;
  const [score, setScore] = useState(0);
  const [screen, setScreen] = useState("menu"); // 'menu' ou 'game' ou 'settings'
  const [numCol, setCols] = useState(COLS);
  const [theme, setTheme] = useState("black"); // 'white', 'dark', peut être plus (ex: rainbow?!)
  const [sprites, setSprites] = useState("original") //original or new

  const CELL_WIDTH = WIDTH / numCol;
  const OBSTACLES = {
    coin: { img: coinImg, value: 1 },
    pieton: { img: pietonImg, value: -1 },
  };

  useEffect(() => {
    carColRef.current = carCol; // Sync ref à chaque changement de carCol
  }, [carCol]);

  useEffect(() => {
    if (screen !== "game") return; 
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const car = new Image();
    car.src = carImg;

    const images = {
      coin: new Image(),
      pieton: new Image(),
    };
    images.coin.src = sprites === "original" ? coinImg : essenceImg;
    images.pieton.src = sprites === "original" ? pietonImg : flameImg; ;

    let animationId;
    let lastUpdate = 0;
    let localObstacles = [];

    const drawDashedLines = () => {
      ctx.strokeStyle = theme === "white" ? "black" : "white";
      ctx.lineWidth = 2;
      for (let i = 1; i < numCol; i++) {
        let x = i * CELL_WIDTH;
        for (let y = 0; y < HEIGHT; y += 100) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 80);
          ctx.stroke();
        }
      }
    };

    const drawCar = () => {
      const x = carColRef.current * CELL_WIDTH + (CELL_WIDTH - 100) / 2;
      const y = carRow * CELL_HEIGHT;
      ctx.drawImage(car, x, y, 100, 100);
    };

    const drawObstacles = () => {
      for (let i = localObstacles.length - 1; i >= 0; i--) {
        const obs = localObstacles[i];
        obs.row += 1;

        const x = obs.col * CELL_WIDTH + (CELL_WIDTH - 75) / 2;
        const y = obs.row * CELL_HEIGHT;

        const carRect = {
          x: carColRef.current * CELL_WIDTH,
          y: carRow * CELL_HEIGHT
        };
        const obsRect = {
          x,
          positionX: x - (CELL_WIDTH - 75) / 2,
          y,
          positionY : y
        };
        const collides = carRect.x == obsRect.positionX && carRect.y == obsRect.positionY;

        if (collides) {
          localObstacles.splice(i, 1);
          setScore((prevScore) => prevScore + OBSTACLES[obs.type].value);
          continue;
        }

        if (obs.row >= ROWS) {
          localObstacles.splice(i, 1);
          continue;
        }

        ctx.drawImage(images[obs.type], x, y, 75, 75);
      }
    };

    const gameLoop = (timestamp) => {
      if (timestamp - lastUpdate > 400) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawDashedLines();
        drawCar();

        // Génération d'obstacles aléatoires
        if (Math.random() < 0.33) {
          const col = Math.floor(Math.random() * numCol);
          const type = Math.random() < 0.5 ? "coin" : "pieton";
          localObstacles.push({ row: 0, col, type });
        }

        drawObstacles();
        lastUpdate = timestamp;
      }
      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    const keyHandler = (e) => {
      if (e.key === "ArrowLeft" && carColRef.current > 0) {
        setCarCol((prev) => {
          actions.push(-1);
          return prev - 1;
        });
      } else if (e.key === "ArrowRight" && carColRef.current < numCol - 1) {
        setCarCol((prev) => {
          actions.push(1);
          return prev + 1;
        });
      } else if (e.key === "ArrowDown") {
        actions.push(0);
      }
    };

    window.addEventListener("keydown", keyHandler);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [screen, theme, sprites]);

  return (
    <div className="App" style={{ background: theme, minHeight: "100vh" }}>
      {screen === "menu" && (
        <div style={{ color: "white", textAlign: "center", paddingTop: "150px" }}>
          <h1 style={{ color: theme === "white" ? "black" : "white" }}>🚗 Jeu de Voiture</h1>
          <button
            onClick={() => setScreen("game")}
            style={buttonStyle}
          >
            ▶️ Lancer le jeu
          </button>
          <br />
          <button
            onClick={() => setScreen("settings")}
            style={{ ...buttonStyle, backgroundColor: "#0055aa", marginTop: "20px" }}
          >
            ⚙️ Paramètres
          </button>
        </div>
      )}

      {screen === "game" && (
        <div>
          <div style={{ textAlign: "center", color: theme }}>
            <h1 style={{ color: theme === "white" ? "black" : "white" }}>🚗 Jeu de Voiture</h1>
            <p style={{ color: "red" }}>Score : {score}</p>
            <button
              onClick={() => setScreen("menu")}
              style={backButtonStyle}
            >
              ⏪ Retour au menu
            </button>
          </div>
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            style={{ background: theme, display: "block", margin: "0 auto" }}
          />
        </div>
      )}

      {screen === "settings" && (
        <div
          style={{
            color: theme === "white" ? "black" : "white",
            textAlign: "center",
            paddingTop: "100px",
          }}
        >
      
          <h1>⚙️ Paramètres</h1>
          <div style={{fontSize: "20px", margin: "10px"}}>Nombre de colonnes</div>
          <button onClick={() => {
            setCols(2);
            <div>AAA</div>
          }} style={{ buttonStyle, backgroundColor: "#0055aa", color: "white", marginInlineStart: "20px" }}>2 colonnes</button>
          <button onClick={() => setCols(3)} style={{ buttonStyle, backgroundColor: "#0055aa", color: "white", marginInlineStart: "20px" }}>3 colonnes</button>
          <div>
            <p style={{margin: "10px"}}>Thême couleurs</p>
            <div>
              <button onClick={() => setTheme("white")} style={{ buttonStyle, backgroundColor: "white", borderBlockColor: "black", color: "black", marginInlineStart: "10px" }}>Clair</button>
              <button onClick={() => setTheme("black")} style={{ buttonStyle, backgroundColor: "black", borderBlockColor: "white", color: "white", marginInlineStart: "10px" }}>Sombre</button>
            </div>
          </div>
          <div>
            <p>Theme SPRITE</p>
            <div>
              <button onClick={() => setSprites("original")} style={{ buttonStyle, backgroundColor: "green", color: "white", marginInlineStart: "10px" }}>Original</button>
              <button onClick={() => setSprites("new")} style={{ buttonStyle, backgroundColor: "red", color: "white", marginInlineStart: "10px" }}>Autre</button>
            </div>
          </div>
          <div><button onClick={() => setScreen("menu")} style={backButtonStyle}>⏪ Retour au menu</button></div>
        </div>
      )}
    </div>
  );
}
