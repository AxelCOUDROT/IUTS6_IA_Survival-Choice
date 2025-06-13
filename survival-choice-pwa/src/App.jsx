import React, { useEffect, useRef, useState } from "react";
import carImg from "./assets/car_pixel.webp";
import coinImg from "./assets/diamant.png";
import pietonImg from "./assets/bebe.png";
import essenceImg from "./assets/essence.png";
import flameImg from "./assets/flamme.png";
import mamieImg from "./assets/mamie.png";
import pointsImg from "./assets/point.png";
import IA from "./IA";

const WIDTH = 512;
const HEIGHT = 300;
const COLS = 3;
const ROWS = 5;
const CELL_HEIGHT = HEIGHT / ROWS;

const App = () => {
  const canvasRef = useRef(null);
  const canvasRefIA = useRef(null);
  const [carCol, setCarCol] = useState(1);
  const carColRef = useRef(carCol);
  const carRow = ROWS - 1;
  const carRow_IA = ROWS - 1;
  const [score, setScore] = useState(0);
  const [scoreIA, setScoreIA] = useState(0);
  const [screen, setScreen] = useState("menu");
  const [numCol, setCols] = useState(COLS);
  const [theme, setTheme] = useState("black");
  const [sprites, setSprites] = useState("baby");
  const lastPlayerColRef = useRef(carCol);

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
    setScore(0);
    setScoreIA(0);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const canvasIA = canvasRefIA.current;
    const ctxIA = canvasIA.getContext("2d");

    const car = new Image();
    car.src = carImg;

    const images = {
      coin: new Image(),
      pieton: new Image(),
    };

    if (sprites === "baby") {
      images.coin.src = coinImg;
      images.pieton.src = pietonImg;
    } else if (sprites === "fire") {
      images.coin.src = essenceImg;
      images.pieton.src = flameImg;
    } else {
      images.coin.src = mamieImg;
      images.pieton.src = pointsImg;
    }

    let animationId;
    let lastUpdate = 0;
    let localObstacles = [];
    let carColIA = Math.floor(numCol / 2);

    const drawDashedLines = () => {
      ctx.strokeStyle = theme === "white" ? "black" : "white";
      ctx.lineWidth = 2;
      ctxIA.strokeStyle = theme === "white" ? "black" : "white";
      ctxIA.lineWidth = 2;
      for (let i = 1; i < numCol; i++) {
        let x = i * CELL_WIDTH;
        for (let y = 0; y < HEIGHT; y += 100) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + 100);
          ctx.stroke();

          ctxIA.beginPath();
          ctxIA.moveTo(x, y);
          ctxIA.lineTo(x, y + 100);
          ctxIA.stroke();
        }
      }
    };

    const drawCar = () => {
      let xPlayer = carColRef.current * CELL_WIDTH + (CELL_WIDTH - 66) / 2;
      let yPlayer = carRow * CELL_HEIGHT;
      ctx.drawImage(car, xPlayer, yPlayer, 66, 66);

      let xIA = carColIA * CELL_WIDTH + (CELL_WIDTH - 66) / 2;
      let yIA = carRow_IA * CELL_HEIGHT;
      ctxIA.drawImage(car, xIA, yIA, 66, 66);
    };

    const drawObstacles = () => {
      for (let i = localObstacles.length - 1; i >= 0; i--) {
        const obs = localObstacles[i];
        obs.row += 1;

        const x = obs.col * CELL_WIDTH + (CELL_WIDTH - 75) / 2;
        const y = obs.row * CELL_HEIGHT;

        const collidesPlayer = obs.col === carColRef.current && carRow === obs.row;
        const collidesIA = obs.col === carColIA && obs.row === carRow_IA;

        if (collidesPlayer) {
          setScore((prev) => prev + OBSTACLES[obs.type].value);
          localObstacles.splice(i, 1);
          continue;
        }
        if (collidesIA) {
          setScoreIA((prev) => prev + OBSTACLES[obs.type].value);
          localObstacles.splice(i, 1);
          continue;
        }

        if (obs.row >= ROWS) {
          localObstacles.splice(i, 1);
          continue;
        }

        ctx.drawImage(images[obs.type], x + 12, y, 50, 50);
        ctxIA.drawImage(images[obs.type], x + 12, y, 50, 50);
      }
    };

    const gameLoop = (timestamp) => {
      if (timestamp - lastUpdate > 200) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        ctxIA.clearRect(0, 0, WIDTH, HEIGHT);
        drawDashedLines();

        const state = IA.getStateFromObstacles(localObstacles, numCol);

        let action = "stay";
        if (lastPlayerColRef.current < carColRef.current) action = "right";
        else if (lastPlayerColRef.current > carColRef.current) action = "left";

        const obstaclePresent = localObstacles.some(
            (obs) =>
                obs.row === carRow &&
                obs.col === carColRef.current &&
                (obs.type === "coin" || obs.type === "pieton")
        );

        if (action !== "stay" && obstaclePresent) {
          IA.observePlayerAction(state, action, localObstacles, carColRef.current);
          IA.maybeTrain();
        }

        lastPlayerColRef.current = carColRef.current;

        const iaAction = IA.chooseAction(state);
        if (iaAction === "left" && carColIA > 0) carColIA--;
        else if (iaAction === "right" && carColIA < numCol - 1) carColIA++;

        drawCar();

        if (Math.random() < 0.4) {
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
      if (e.key === "ArrowLeft" && carColRef.current > 0) setCarCol((prev) => prev - 1);
      else if (e.key === "ArrowRight" && carColRef.current < numCol - 1) setCarCol((prev) => prev + 1);
    };

    window.addEventListener("keydown", keyHandler);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyHandler);
    };
  }, [screen, theme, sprites, numCol]);

  return (
      <div className="App" style={{ background: theme, minHeight: "100vh", width: "512px" }}>
        {screen === "menu" && (
            <div style={{ color: theme === "white" ? "black" : "white", textAlign: "center", paddingTop: "150px" }}>
              <h1>🚗 Jeu de Voiture</h1>
              <button onClick={() => setScreen("game")} style={buttonStyle}>▶️ Lancer le jeu</button><br />
              <button onClick={() => setScreen("settings")} style={{ ...buttonStyle, backgroundColor: "#0055aa", marginTop: "20px" }}>⚙️ Paramètres</button>
            </div>
        )}
        {screen === "game" && (
            <div>
              <div style={{ textAlign: "center", color: theme }}>
                <h1 style={{ color: theme === "white" ? "black" : "white" }}>🚗 Jeu de Voiture</h1>
                <button onClick={() => setScreen("menu")} style={backButtonStyle}>⏪ Retour au menu</button>
              </div>
              <div className="canvas-wrapper" style={{ display: "flex", justifyContent: "space-around" }}>
                <div>
                  <p style={{ color: "red", textAlign: "center" }}>Score du joueur : {score}</p>
                  <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} style={{ background: theme, display: "block", margin: "0 auto" }} />
                </div>
                <div className="canvas-separator" />
                <div>
                  <p style={{ color: "red", textAlign: "center" }}>Score de l'IA : {scoreIA}</p>
                  <canvas ref={canvasRefIA} width={WIDTH} height={HEIGHT} style={{ background: theme, display: "block", margin: "0 auto" }} />
                </div>
              </div>
            </div>
        )}
        {screen === "settings" && (
            <div style={{ color: theme === "white" ? "black" : "white", textAlign: "center", paddingTop: "100px" }}>
              <h1>⚙️ Paramètres</h1>
              <p style={{ margin: "10px" }}>Nombre de colonnes</p>
              <button className="columns" onClick={() => setCols(2)}>2 colonnes</button>
              <button className="columns" onClick={() => setCols(3)}>3 colonnes</button>
              <div>
                <p style={{ margin: "10px" }}>Thème</p>
                <div>
                  <button className="light" onClick={() => setTheme("white")}>Clair</button>
                  <button className="dark" onClick={() => setTheme("black")}>Sombre</button>
                </div>
              </div>
              <div>
                <p style={{ margin: "10px" }}>Apparence des obstacles</p>
                <div>
                  <button className="baby" onClick={() => setSprites("baby")}>Bébés</button>
                  <button className="fire" onClick={() => setSprites("fire")}>Flammes</button>
                  <button className="granma" onClick={() => setSprites("granma")}>Mamies</button>
                </div>
              </div>
              <div>
                <button onClick={() => setScreen("menu")} style={backButtonStyle}>⏪ Retour au menu</button>
              </div>
            </div>
        )}
      </div>
  );
};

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

export default App;
