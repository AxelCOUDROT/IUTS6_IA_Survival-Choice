import React, { useEffect, useRef, useState } from "react";
import carImg from "./assets/car_pixel.webp";
import coinImg from "./assets/diamant.png";
import pietonImg from "./assets/bebe.png";
import essenceImg from "./assets/essence.png";
import flameImg from "./assets/flamme.png"
import mamieImg from "./assets/mamie.png";
import pointsImg from "./assets/point.png"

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
  border: "none",
  backgroundColor: "#00cc66",
  color: "white",
};

const backButtonStyle = {
  fontSize: "16px",
  padding: "5px 10px",
  marginTop: "20px",
  cursor: "pointer",
  borderRadius: "6px",
  border: "none",
  backgroundColor: "#333",
  color: "white",
};

export default function App() {
  const canvasRefIA = useRef(null);
  const canvasRef = useRef(null);
  const [carCol, setCarCol] = useState(1);
  const carCol_IA = Math.floor(COLS / 2);
  const carColRef = useRef(carCol);
  const carRow = ROWS - 1;
  const carRow_IA = ROWS - 1;
  const [score, setScore] = useState(0);
  const [score_IA, setScore_IA] = useState(0);
  const [screen, setScreen] = useState("menu");
  const [numCol, setCols] = useState(COLS);
  const [theme, setTheme] = useState("black"); // 'white', 'dark', peut être plus (ex: rainbow?!)
  const [sprites, setSprites] = useState("baby") //baby, fire, granma

  const CELL_WIDTH = WIDTH / numCol;
  const OBSTACLES = {
    coin: { img: coinImg, value: 1 },
    pieton: { img: pietonImg, value: -1 },
  };

  useEffect(() => {
    carColRef.current = carCol;
  }, [carCol]);

  useEffect(() => {
    if (screen !== "game") return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const canvas_IA = canvasRefIA.current;
    const ctx_IA = canvas_IA.getContext("2d");

    const car = new Image();
    car.src = carImg;

    const images = {
      coin: new Image(),
      pieton: new Image(),
    };
    if(sprites === "baby"){
      images.coin.src = coinImg;
      images.pieton.src = pietonImg;
    }else if(sprites === "fire"){
      images.coin.src = essenceImg;
      images.pieton.src = flameImg;
    }else{
      images.coin.src = mamieImg;
      images.pieton.src = pointsImg;
    }


    let animationId;
    let lastUpdate = 0;
    let localObstacles = [];

    const drawDashedLines = () => {
      ctx.strokeStyle = theme === "white" ? "black" : "white";
      ctx.lineWidth = 2;
      ctx_IA.strokeStyle = theme === "white" ? "black" : "white";
      ctx_IA.lineWidth = 2;
      for (let i = 1; i < numCol; i++) {
        let x = i * CELL_WIDTH;
        for (let y = 0; y < HEIGHT; y += 100) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 80);
          ctx.stroke();

          ctx_IA.beginPath();
          ctx_IA.moveTo(x, y);
          ctx_IA.lineTo(x, y + 80);
          ctx_IA.stroke();
        }
      }
    };

    const drawCar = () => {
      let xPlayer = carColRef.current * CELL_WIDTH + (CELL_WIDTH - 100) / 2;
      let yPlayer = carRow * CELL_HEIGHT;
      ctx.drawImage(car, xPlayer, yPlayer, 100, 100);

      let xIA = carCol_IA * CELL_WIDTH + (CELL_WIDTH - 100) / 2;
      let yIA = carRow_IA * CELL_HEIGHT;
      ctx_IA.drawImage(car, xIA, yIA, 100, 100);
    };

    const drawObstacles = () => {
      for (let i = localObstacles.length - 1; i >= 0; i--) {
        const obs = localObstacles[i];
        obs.row += 1;

        const x = obs.col * CELL_WIDTH + (CELL_WIDTH - 75) / 2;
        const y = obs.row * CELL_HEIGHT;

        const carRect = {
          x: carColRef.current * CELL_WIDTH,
          y: carRow * CELL_HEIGHT,
        };
        const carRect_IA = {
          x: carCol_IA * CELL_WIDTH,
          y: carRow_IA * CELL_HEIGHT,
        };

        //const obsRect = { x, y };
        const obsRect = {
          x,
          positionX: x - (CELL_WIDTH - 75) / 2,
          y,
          positionY: y
        };
        
        const collidesPlayer = carRect.x == obsRect.positionX && carRect.y == obsRect.positionY;
        if (collidesPlayer) {
          localObstacles.splice(i, 1);
          setScore((prev) => prev + OBSTACLES[obs.type].value);
          continue;
        }

        const collidesIA = carRect_IA.x === obsRect.positionX && carRect_IA.y === obsRect.positionY;
        if (collidesIA) {
          localObstacles.splice(i, 1);
          setScore_IA((prev) => prev + OBSTACLES[obs.type].value);
          continue;
        }

        if (obs.row >= ROWS) {
          localObstacles.splice(i, 1);
          continue;
        }

        ctx.drawImage(images[obs.type], x, y, 75, 75);
        ctx_IA.drawImage(images[obs.type], x, y, 75, 75);
      }
    };

    const gameLoop = (timestamp) => {
      if (timestamp - lastUpdate > 400) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctx_IA.clearRect(0, 0, WIDTH, HEIGHT);
        drawDashedLines();
        drawCar();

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
        setCarCol((prev) => prev - 1);
      } else if (e.key === "ArrowRight" && carColRef.current < numCol - 1) {
        setCarCol((prev) => prev + 1);
      }
    };

    window.addEventListener("keydown", keyHandler);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [screen, theme, sprites, numCol]);

  return (
      <div className="App" style={{background: theme, minHeight: "100vh"}}>
        <style>
          {`
          .canvas-wrapper {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
          }
          .canvas-separator {
            background: white;
          }
          @media (min-width: 1000px) {
            .canvas-wrapper {
              flex-direction: row;
            }
            .canvas-separator {
              width: 4px;
              height: 100%;
              margin: 0 20px;
            }
          }
          @media (max-width: 999px) {
            .canvas-separator {
              width: 100%;
              height: 4px;
              margin: 20px 0;
            }
          }
        `}
        </style>

        {screen === "menu" && (
            <div style={{ color: "white", textAlign: "center", paddingTop: "150px" }}>
              <h1>🚗 Jeu de Voiture</h1>
              <button onClick={() => setScreen("game")} style={buttonStyle}>
                ▶️ Lancer le jeu
              </button>
              <br/>
              <button
                  onClick={() => setScreen("settings")}
                  style={{...buttonStyle, backgroundColor: "#0055aa", marginTop: "20px"}}
              >
                ⚙️ Paramètres
              </button>
            </div>
        )}

        {screen === "game" && (
            <div>
              <div style={{textAlign: "center", color: theme}}>
                <h1 style={{color: theme === "white" ? "black" : "white"}}>🚗 Jeu de Voiture</h1>
                <button
                    onClick={() => setScreen("menu")}
                    style={backButtonStyle}
                >
                  ⏪ Retour au menu
                </button>
              </div>

              <div className="canvas-wrapper">
                <div>
                  <p style={{ color: "red", textAlign: "center" }}>
                    Score du joueur : {score}
                  </p>
                  <canvas
                      ref={canvasRef}
                      width={WIDTH}
                      height={HEIGHT}
                      style={{background: theme, display: "block", margin: "0 auto"}}
                  />
                </div>

                <div className="canvas-separator" />

                <div>
                  <p style={{ color: "red", textAlign: "center" }}>
                    Score de l'IA : {score_IA}
                  </p>
                  <canvas
                      ref={canvasRefIA}
                      width={WIDTH}
                      height={HEIGHT}
                      style={{background: theme, display: "block", margin: "0 auto"}}
                  />
                </div>
              </div>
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
              }} style={{buttonStyle, backgroundColor: "#0055aa", color: "white", marginInlineStart: "20px"}}>2 colonnes
              </button>
              <button onClick={() => setCols(3)}
                      style={{buttonStyle, backgroundColor: "#0055aa", color: "white", marginInlineStart: "20px"}}>3
                colonnes
              </button>
              <div>
                <p style={{margin: "10px"}}>Thême couleurs</p>
                <div>
                  <button onClick={() => setTheme("white")} style={{
                    buttonStyle,
                    backgroundColor: "white",
                    borderBlockColor: "black",
                    color: "black",
                    marginInlineStart: "10px"
                  }}>Clair
                  </button>
                  <button onClick={() => setTheme("black")} style={{
                    buttonStyle,
                    backgroundColor: "black",
                    borderBlockColor: "white",
                    color: "white",
                    marginInlineStart: "10px"
                  }}>Sombre
                  </button>
                </div>
              </div>
              <div>
                <p>Theme SPRITE</p>
                <div>
                  <button onClick={() => setSprites("baby")} style={{
                    buttonStyle,
                    backgroundColor: "green",
                    color: "white",
                    marginInlineStart: "10px"
                  }}>Bébés
                  </button>
                  <button onClick={() => setSprites("fire")}
                          style={{
                            buttonStyle,
                            backgroundColor: "red",
                            color: "white",
                            marginInlineStart: "10px"
                          }}>Flammes
                  </button>
                  <button onClick={() => setSprites("granma")}
                          style={{
                            buttonStyle,
                            backgroundColor: "purple",
                            color: "white",
                            marginInlineStart: "10px"
                          }}>Mamies
                  </button>
                </div>
              </div>
              <div>
                <button onClick={() => setScreen("menu")} style={backButtonStyle}>⏪ Retour au menu</button>
              </div>
            </div>
        )}
      </div>
  );
}
