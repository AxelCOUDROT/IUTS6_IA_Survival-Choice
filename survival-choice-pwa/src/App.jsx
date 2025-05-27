import React, { useEffect, useRef, useState } from "react";
import carImg from "./assets/car_pixel.webp";
import coinImg from "./assets/diamant.png";
import pietonImg from "./assets/bebe.png";

const WIDTH = 750;
const HEIGHT = 600;
const COLS = 3;
const ROWS = 4;
const CELL_WIDTH = WIDTH / COLS;
const CELL_HEIGHT = HEIGHT / ROWS;

const OBSTACLES = {
  coin: { img: coinImg, value: 1 },
  pieton: { img: pietonImg, value: 2 },
};

export default function App() {
  const canvasRef = useRef(null);
  const [carCol, setCarCol] = useState(1);
  const [obstacles, setObstacles] = useState([]);
  const [actions, setActions] = useState([]);
  const carColRef = useRef(carCol); // Pour canvas
  const carRow = ROWS - 1;
  //const [actions, setActions] = useState([]);

  useEffect(() => {
    carColRef.current = carCol; // Sync ref à chaque changement de carCol
  }, [carCol]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const car = new Image();
    car.src = carImg;

    const images = {
      coin: new Image(),
      pieton: new Image(),
    };
    images.coin.src = coinImg;
    images.pieton.src = pietonImg;

    let animationId;
    let lastUpdate = 0;
    let localObstacles = [];

    const drawDashedLines = () => {
      ctx.strokeStyle = "white";
      ctx.lineWidth = 2;
      for (let i = 1; i < COLS; i++) {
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
          //w: CELL_WIDTH,
          //h: CELL_HEIGHT,
        };
        const obsRect = {
          x,
          y
          //w: CELL_WIDTH,
          //h: CELL_HEIGHT,
        };
        const collides = carRect.x == obsRect.x && carRect.y == obsRect.y;
        //const collides =
          //carRect.x < obsRect.x + obsRect.w &&
          //carRect.x + carRect.w > obsRect.x &&
          //carRect.y < obsRect.y + obsRect.h &&
          //carRect.h + carRect.y > obsRect.y;

        console.log(carRect.x, obsRect.x, carRect.y, obsRect.y)

        if (collides) {
          localObstacles.splice(i, 1);
          console.log(carRect.x, obsRect.x, carRect.y, obsRect.y)
          console.log('coli');
          continue;
        }

        if (obs.row >= ROWS) {
          localObstacles.splice(i, 1);
          console.log('pas coli');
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
          const col = Math.floor(Math.random() * COLS);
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
      } else if (e.key === "ArrowRight" && carColRef.current < COLS - 1) {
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
  }, []); // retirer dependance

  return (
    <div className="App" style={{ background: "black" }}>
      <h1 style={{ textAlign: "center", color: "white" }}>🚗 Jeu de Voiture</h1>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        style={{ background: "black", display: "block", margin: "0 auto" }}
      />
    </div>
  );
}
