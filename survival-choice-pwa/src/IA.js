import * as tf from "@tensorflow/tfjs";

const IA = (() => {
    const inputSize = 15; // 5 lignes × 3 colonnes
    const actionMap = { left: 0, stay: 1, right: 2 };
    const reverseActionMap = ["left", "stay", "right"];
    const numActions = 3;
    const trainingData = [];

    let model;

    const createModel = () => {
        const m = tf.sequential();
        m.add(tf.layers.dense({ units: 32, inputShape: [inputSize], activation: "relu" }));
        m.add(tf.layers.dense({ units: 32, activation: "relu" }));
        m.add(tf.layers.dense({ units: numActions, activation: "softmax" }));
        m.compile({ optimizer: tf.train.adam(0.01), loss: "categoricalCrossentropy" });
        return m;
    };

    const getStateFromObstacles = (obstacles, numCol) => {
        const grid = Array(5).fill(null).map(() => Array(numCol).fill(0));
        obstacles.forEach((obs) => {
            if (obs.row >= 0 && obs.row < 5 && obs.col >= 0 && obs.col < numCol) {
                grid[obs.row][obs.col] = obs.type === "coin" ? 1 : -1;
            }
        });
        return grid.flat();
    };

    const observePlayerAction = (state, action, obstacles, col) => {
        const a = actionMap[action];
        trainingData.push({ state, action: a });
    };

    const balanceData = (data, nActions = 3, ratio = 0.3) => {
        const grouped = Array.from({ length: nActions }, () => []);
        for (const d of data) grouped[d.action].push(d);

        const balanced = [];
        const lengths = grouped.map((g) => Math.floor(g.length * ratio));
        const maxLen = Math.max(...lengths);

        for (let group of grouped) {
            const selected = group.slice(-maxLen);
            while (group.length && selected.length < maxLen) {
                selected.push(...group.slice(0, maxLen - selected.length));
            }
            balanced.push(...selected.slice(0, maxLen));
        }

        return shuffleArray(balanced);
    };

    const shuffleArray = (array) => {
        return array
            .map((val) => ({ val, sort: Math.random() }))
            .sort((a, b) => a.sort - b.sort)
            .map(({ val }) => val);
    };

    const maybeTrain = async () => {
        if (trainingData.length < 20) return;

        const balanced = balanceData(trainingData, numActions);
        const xs = balanced.map((d) => d.state);
        const ys = balanced.map((d) => {
            const y = Array(numActions).fill(0);
            y[d.action] = 1;
            return y;
        });

        const xTensor = tf.tensor2d(xs);
        const yTensor = tf.tensor2d(ys);

        await model.fit(xTensor, yTensor, { epochs: 5, shuffle: true });

        xTensor.dispose();
        yTensor.dispose();
    };

    const chooseAction = (state) => {
        if (!model || Math.random() < 0.05) {
            return reverseActionMap[Math.floor(Math.random() * numActions)];
        }
        const input = tf.tensor2d([state]);
        const prediction = model.predict(input);
        const actionIndex = prediction.argMax(1).dataSync()[0];
        input.dispose();
        prediction.dispose();
        return reverseActionMap[actionIndex];
    };

    const init = () => {
        model = createModel();
    };

    return {
        init,
        getStateFromObstacles,
        observePlayerAction,
        maybeTrain,
        chooseAction,
    };
})();

IA.init();
export default IA;
