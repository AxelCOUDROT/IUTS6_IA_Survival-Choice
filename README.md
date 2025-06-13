# Survival Choice
Le README original à été laissé 

## Auteurs
- Lena Jacquemain
- Lucas Charmettant
- Nino Sauvageot
- Axel Coudrot

## Prérequis

- Node.js (version recommandée : 18.x ou supérieure)
- npm (ou yarn)

## Installer les dépendances :
```
npm install
```
## Démarrer le serveur de développement :
```
npm run dev
```
L'application sera accessible via http://localhost:5173

## Optionnel : Utilisation avec Docker

Lancer le conteneur :
```
docker compose up -d
```

Arrêter et supprimer les conteneurs, volumes et réseaux associés :
```
docker compose down --volumes --remove-orphans
```

Supprimer l’image Docker utilisée :
```
docker rmi survival-choice:latest
```

Le site sera ensuite accessible à http://localhost

## Technologies utilisées
- React 19.1
- TensorFlow.js 4.22
- PWA via vite-plugin-pwa
