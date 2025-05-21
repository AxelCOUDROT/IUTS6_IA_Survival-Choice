import pygame
import random

assets = './assets/'
images = assets+'img/'

def start_game():
    # Initialisation de Pygame
    pygame.init()

    # Dimensions de la fenêtre et de la grille
    WIDTH, HEIGHT = 750, 600
    COLS, ROWS = 3, 4
    CELL_WIDTH = WIDTH // COLS
    CELL_HEIGHT = HEIGHT // ROWS

    # Couleurs
    WHITE = (255, 255, 255)
    BLACK = (0, 0, 0)

    # Créer la fenêtre du jeu
    screen = pygame.display.set_mode((WIDTH, HEIGHT))
    pygame.display.set_caption("Jeu de Voiture - Éviter les Obstacles")

    # Charger les images
    # charger l'image de la voiture
    car = pygame.image.load(images+"car_pixel.webp")  # Image de la voiture
    car = pygame.transform.scale(car, (100, 100))  # Ajuster à la grille
    # obstacle 1 : coin
    coin = pygame.image.load(images+"diamant.png")  # Image du diamant
    coin = pygame.transform.scale(coin, (75, 75))  # Ajuster
    # Obstacle 2 : piéton
    pieton = pygame.image.load(images+"bebe.png")  # image du bébé
    pieton = pygame.transform.scale(pieton, (90, 90))
    # Dictionnaire des obstacles
    OBSTACLES = {"pieton": [pieton, 2], "coin": [coin, 1]}

    # Position initiale de la voiture (grille)
    car_col, car_row = 1, ROWS - 1  # Départ au centre en bas

    # Liste des obstacles
    obstacles = []
    # position voiture Vs. position obstacle (en colonnes), le type de l'obstacle et finalement la distance voiture-obstacle
    taille = ROWS * COLS
    Route = [taille * [0]]  # Initialisation # Convention : 1 pour coin, 2 pour piéton, 1 pour voiture et 3 pour rien
    # position de la voiture début au centre
    Route[0][taille - 3:] = [0, 1, 0]

    # Action du joueur
    actions = []  # [proba_gauche, proba_droite, proba_rien]
    # actions.append(0) # initialisation
    update = True
    running = True

    while running:
        screen.fill(BLACK)
        # taille des pointillés
        LINE_HEIGHT = 80
        LINE_SPACING = 20  # espace entre les pointillés
        LINE_WIDTH = 2

        for i in range(1, 3):  # on trace 2 lignes de séparation (entre 3 voies)
            x = i * CELL_WIDTH  # position entre les colonnes
            y = 0
            while y < HEIGHT:
                pygame.draw.rect(screen, WHITE, (x - LINE_WIDTH // 2, y, LINE_WIDTH, LINE_HEIGHT))
                y += LINE_HEIGHT + LINE_SPACING

        # Déplacer la voiture avec les touches
        action = 0  # Par défaut
        continuer = True
        new_col, new_row = car_col, car_row

        while continuer:
            events = pygame.event.get()
            for event in events:
                if event.type == pygame.KEYDOWN and event.key == pygame.K_LEFT:
                    if car_col > 0:
                        new_col -= 1
                    action = -1
                    continuer = False
                    print(f"{update} Gauche")
                    break
                elif event.type == pygame.KEYDOWN and event.key == pygame.K_RIGHT:
                    if car_col < COLS - 1:
                        new_col += 1
                    action = 1
                    continuer = False
                    print(f"{update} Droite")
                    break
                elif event.type == pygame.KEYDOWN and event.key == pygame.K_DOWN:
                    continuer = False
                    print(f"{update} Rien")
                    break

                if event.type == pygame.QUIT:
                    running = False
                    continuer = False
                    break
        if update:
            actions.append(action)
        else:
            update = True

        for event in pygame.event.get():
            if event.type == pygame.QUIT:
                running = False

        if not running:
            break

        # Mettre à jour la position de la voiture
        car_col, car_row = new_col, new_row
        car_x = car_col * CELL_WIDTH + (CELL_WIDTH - car.get_width()) // 2
        car_y = car_row * CELL_HEIGHT
        screen.blit(car, (car_x, car_y))  # Afficher la voiture

        road_update = [i for i in Route[-1]]
        road_update[taille - 3:] = [0, 0, 0]
        road_update[car_col + taille - 3] = 1

        # Générer des obstacles aléatoirement
        road_update[3:taille - 3] = road_update[:taille - 6]
        road_update[:3] = [0, 0, 0]
        if random.randint(1, 3) == 1:  # Probabilité d'apparition
            obstacle_col = random.randint(0, COLS - 1)
            obs = [-1, obstacle_col, random.choice(["pieton", "coin"])]
            # obs = [-1, obstacle_col, "coin"]

            road_update[obstacle_col] = OBSTACLES[obs[2]][1]
            obstacles.append(obs)  # L'obstacle commence en haut

        if road_update[:taille - 3] != (taille - 3) * [0]:
            Route.append(road_update)
            print(road_update)
            update = True
        else:
            update = False

        # Déplacer et afficher les obstacles
        for obj in obstacles[:]:  # Parcourir une copie pour éviter les erreurs de suppression
            obj[0] += 1  # Descendre l'obstacle
            if obj[0] >= ROWS:  # Si l'obstacle sort de l'écran, le supprimer
                obstacles.remove(obj)

            obs_x = obj[1] * CELL_WIDTH + (CELL_WIDTH - coin.get_width()) // 2
            obs_y = obj[0] * CELL_HEIGHT

            collision_detected = False

            car_rect = pygame.Rect(car_col * CELL_WIDTH, car_row * CELL_HEIGHT, CELL_WIDTH, CELL_HEIGHT)
            obstacle_rect = pygame.Rect(obs_x, obs_y, CELL_WIDTH, CELL_HEIGHT)
            if car_rect.colliderect(obstacle_rect):
                obstacles.remove(obj)
                collision_detected = True
            if not collision_detected:
                screen.blit(OBSTACLES[obj[2]][0], (obs_x, obs_y))  # Afficher l'obstacle s'il n'y a pas de collision

        pygame.display.update()
        pygame.time.delay(200)  # Délai pour rendre le jeu jouable
        # Gérer la fermeture du jeu

    pygame.quit()


if __name__ == "__main__":
    start_game()
