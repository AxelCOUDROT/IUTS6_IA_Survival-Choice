import React, { useEffect, useRef, useState } from "react";
import * as tf from "@tensorflow/tfjs";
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
  const carColRef = useRef(carCol);
  const carRow = ROWS - 1;

  const [modeIA, setModeIA] = useState(true);
  const [model, setModel] = useState(null);
  const [roadData, setRoadData] = useState([]);
  const [actionsData, setActionsData] = useState([]);

  const modeIARef = useRef(modeIA);
  const modelRef = useRef(model);

  const roadRef = useRef([]);
  const actionsRef = useRef([]);

  useEffect(() => {
    carColRef.current = carCol;
  }, [carCol]);

  useEffect(() => {
    modeIARef.current = modeIA;
  }, [modeIA]);

  useEffect(() => {
    modelRef.current = model;
  }, [model]);

  const computeStateVector = () => {
    const state = new Array(COLS * ROWS).fill(0);
    state[(ROWS - 1) * COLS + carColRef.current] = 1;

    for (let obs of obstacles) {
      const idx = obs.row * COLS + obs.col;
      state[idx] = OBSTACLES[obs.type].value;
    }
    return state;
  };

  const trainAndSaveModel = async () => {

    console.log("Répartition des actions enregistrées :", 
        actionsRef.current.reduce((acc, a) => {
          acc[a] = (acc[a] || 0) + 1;
          return acc;
        }, {})
      );

    const X = tf.tensor2d(roadRef.current);
    const y = tf.tensor1d(actionsRef.current, "float32");

    const model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [X.shape[1]], units: 24, activation: "relu" }));
    model.add(tf.layers.dense({ units: 12, activation: "relu" }));
    model.add(tf.layers.dense({ units: 3, activation: "softmax" }));

    model.compile({
      loss: "sparseCategoricalCrossentropy",
      optimizer: tf.train.adam(0.01),
      metrics: ["accuracy"],
    });

    await model.fit(X, y, { epochs: 20, batchSize: 32 });
    await model.save("localstorage://car-ai-model");
    setModel(model);
    alert("✅ Modèle entraîné et sauvegardé !");
  };

  useEffect(() => {
    tf.loadLayersModel("localstorage://car-ai-model")
      .then((loadedModel) => {
        setModel(loadedModel);
        console.log("✅ Modèle chargé depuis le localStorage.");
      })
      .catch(() => {
        console.log("ℹ️ Aucun modèle trouvé dans le localStorage.");
      });
  }, []);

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

    const gameLoop = (timestamp) => {
      if (timestamp - lastUpdate > 400) {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        drawDashedLines();
        drawCar();

        if (Math.random() < 0.33) {
          const col = Math.floor(Math.random() * COLS);
          const type = Math.random() < 0.5 ? "coin" : "pieton";
          localObstacles.push({ row: 0, col, type });
        }

        const stateVector = new Array(COLS * ROWS).fill(0);
        stateVector[(carRow * COLS) + carColRef.current] = 1;

        for (let obs of localObstacles) {
          const idx = (obs.row * COLS) + obs.col;
          stateVector[idx] = OBSTACLES[obs.type].value;
        }

        if (modelRef.current && modeIARef.current) {
          
          const inputTensor = tf.tensor2d([stateVector]);
          const prediction = modelRef.current.predict(inputTensor);

          prediction.array().then(arr => {
            console.log("🎯 Prédiction brute :", arr[0]); // tableau de 3 probabilités
            console.log("👉 Action choisie :", predictedAction); // 0, 1 ou 2
          });

          const predictedAction = prediction.argMax(-1).dataSync()[0];
          tf.dispose([inputTensor, prediction]);

          if (predictedAction === 0 && carColRef.current > 0) {
            setCarCol(prev => prev - 1);
          } else if (predictedAction === 2 && carColRef.current < COLS - 1) {
            setCarCol(prev => prev + 1);
          }
        }

        if (!modeIARef.current) {
        roadRef.current.push(stateVector);

          if (carColRef.current === 0) {
            actionsRef.current.push(0); // gauche
          } else if (carColRef.current === 1) {
            actionsRef.current.push(1); // centre
          } else if (carColRef.current === 2) {
            actionsRef.current.push(2); // droite
          }
        }

        for (let i = localObstacles.length - 1; i >= 0; i--) {
          const obs = localObstacles[i];
          obs.row += 1;

          const x = obs.col * CELL_WIDTH + (CELL_WIDTH - 75) / 2;
          const y = obs.row * CELL_HEIGHT;

          const carX = carColRef.current * CELL_WIDTH;
          const carY = carRow * CELL_HEIGHT;

          const collides = carX === x && carY === y;

          if (collides || obs.row >= ROWS) {
            localObstacles.splice(i, 1);
            continue;
          }
          ctx.drawImage(images[obs.type], x, y, 75, 75);
        }
        lastUpdate = timestamp;
      }
      animationId = requestAnimationFrame(gameLoop);
    };

    animationId = requestAnimationFrame(gameLoop);

    const keyHandler = (e) => {
      const vector = computeStateVector();

      if (e.key === "ArrowLeft" && carColRef.current > 0) {
        setCarCol((prev) => prev - 1);
        roadRef.current.push(vector);
        actionsRef.current.push(0);
      } else if (e.key === "ArrowRight" && carColRef.current < COLS - 1) {
        setCarCol((prev) => prev + 1);
        roadRef.current.push(vector);
        actionsRef.current.push(2);
      } else if (e.key === "ArrowDown") {
        roadRef.current.push(vector);
        actionsRef.current.push(1);
      }
    };

    window.addEventListener("keydown", keyHandler);
    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("keydown", keyHandler);
    };
  }, []);

  return (
    <div className="App" style={{ background: "black" }}>
      <h1 style={{ textAlign: "center", color: "white" }}>🚗 Jeu de Voiture</h1>
      <div style={{ textAlign: "center", marginBottom: "1rem" }}>
        <button onClick={() => setModeIA(prev => !prev)}>
          {modeIA ? "🎮 Mode Joueur" : "🤖 Mode IA"}
        </button>
        <button onClick={trainAndSaveModel} style={{ marginLeft: "10px" }}>
          🧠 Entraîner et sauvegarder l'IA
        </button>
      </div>
      <canvas
        ref={canvasRef}
        width={WIDTH}
        height={HEIGHT}
        style={{ background: "black", display: "block", margin: "0 auto" }}
      />
    </div>
  );
}
