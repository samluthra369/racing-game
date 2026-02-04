   let gameState = {
            isPlaying: true,
            score: 0,
            speed: 1,
            carPosition: 50, // percentage from left
            carLanes: [25, 50, 75], // lane positions in percentages
            currentLane: 1,
            obstacles: [],
            gameSpeed: 2,
            lastObstacleTime: 0,
            lastSpeedIncrease: 0,
            frameCount: 0,
            isMoving: false,
            moveDirection: null,
            moveTimeout: null
        };

        const car = document.getElementById('car');
        const gameCanvas = document.getElementById('gameCanvas');
        const scoreElement = document.getElementById('score');
        const speedElement = document.getElementById('speed');
        const gameOverScreen = document.getElementById('gameOver');
        const finalScoreElement = document.getElementById('finalScore');

        // Car movement
        function moveCar(direction) {
            if (!gameState.isPlaying) return;
            
            gameState.isMoving = true;
            gameState.moveDirection = direction;
            
            if (direction === 'left' && gameState.currentLane > 0) {
                gameState.currentLane--;
                gameState.carPosition = gameState.carLanes[gameState.currentLane];
                car.style.transform = `translateX(-50%) rotate(-5deg)`;
                setTimeout(() => {
                    if (gameState.isPlaying) {
                        car.style.transform = 'translateX(-50%) rotate(0deg)';
                    }
                }, 150);
            } else if (direction === 'right' && gameState.currentLane < 2) {
                gameState.currentLane++;
                gameState.carPosition = gameState.carLanes[gameState.currentLane];
                car.style.transform = `translateX(-50%) rotate(5deg)`;
                setTimeout(() => {
                    if (gameState.isPlaying) {
                        car.style.transform = 'translateX(-50%) rotate(0deg)';
                    }
                }, 150);
            }
            
            car.style.left = gameState.carPosition + '%';
            
            // Reset movement state after a short delay
            clearTimeout(gameState.moveTimeout);
            gameState.moveTimeout = setTimeout(() => {
                gameState.isMoving = false;
                gameState.moveDirection = null;
            }, 50);
        }

        // Keyboard controls
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    e.preventDefault();
                    moveCar('left');
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    e.preventDefault();
                    moveCar('right');
                    break;
            }
        });

        // Touch controls for mobile
        let touchStartX = 0;
        gameCanvas.addEventListener('touchstart', (e) => {
            touchStartX = e.touches[0].clientX;
            e.preventDefault();
        });

        gameCanvas.addEventListener('touchend', (e) => {
            const touchEndX = e.changedTouches[0].clientX;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > 50) { // Minimum swipe distance
                if (diff > 0) {
                    moveCar('left');
                } else {
                    moveCar('right');
                }
            }
            e.preventDefault();
        });

        // Create obstacles
        function createObstacle() {
            const obstacle = document.createElement('div');
            obstacle.className = 'obstacle';
            
            const randomLane = Math.floor(Math.random() * 3);
            obstacle.style.left = gameState.carLanes[randomLane] + '%';
            obstacle.style.top = '-70px';
            
            gameCanvas.appendChild(obstacle);
            gameState.obstacles.push({
                element: obstacle,
                lane: randomLane,
                y: -70
            });
        }

        // Update obstacles
        function updateObstacles() {
            const carRect = car.getBoundingClientRect();
            
            gameState.obstacles.forEach((obstacle, index) => {
                if (!obstacle.element) {
                    gameState.obstacles.splice(index, 1);
                    return;
                }
                
                // Update obstacle position
                obstacle.y += gameState.gameSpeed;
                obstacle.element.style.top = obstacle.y + 'px';
                
                // Remove obstacles that are off screen
                if (obstacle.y > 600) {
                    if (obstacle.element && obstacle.element.parentNode) {
                        obstacle.element.remove();
                    }
                    gameState.obstacles.splice(index, 1);
                    gameState.score += Math.floor(10 * (1 + gameState.speed * 0.1));
                    return;
                }
                
                // Check collision with player car
                const obstacleRect = obstacle.element.getBoundingClientRect();
                
                if (!(
                    carRect.right < obstacleRect.left || 
                    carRect.left > obstacleRect.right ||
                    carRect.bottom < obstacleRect.top || 
                    carRect.top > obstacleRect.bottom
                )) {
                    // Collision detected!
                    gameOver();
                    return;
                }
            });
        }

        // Game over
        function gameOver() {
            if (!gameState.isPlaying) return; // Prevent multiple triggers
            
            gameState.isPlaying = false;
            finalScoreElement.textContent = Math.floor(gameState.score);
            gameOverScreen.style.display = 'block';
            
            // Add explosion effect
            car.style.background = '#ff0000';
            car.style.boxShadow = '0 0 30px #ff0000';
            
            // Add shake effect
            gameCanvas.style.animation = 'shake 0.5s';
            setTimeout(() => {
                gameCanvas.style.animation = '';
            }, 500);
        }

        // Restart game
        function restartGame() {
            // Clear existing obstacles
            document.querySelectorAll('.obstacle').forEach(obstacle => {
                if (obstacle.parentNode) {
                    obstacle.parentNode.removeChild(obstacle);
                }
            });
            
            // Reset game state
            gameState = {
                isPlaying: true,
                score: 0,
                speed: 1,
                carPosition: 50,
                carLanes: [25, 50, 75],
                currentLane: 1,
                obstacles: [],
                gameSpeed: 2,
                lastObstacleTime: 0,
                lastSpeedIncrease: 0,
                frameCount: 0,
                isMoving: false,
                moveDirection: null
            };
            
            // Reset car appearance
            car.style.left = '50%';
            car.style.transform = 'translateX(-50%)';
            car.style.background = 'linear-gradient(45deg, #ff4757, #ff3742)';
            car.style.boxShadow = '0 0 10px rgba(255, 71, 87, 0.5)';
            
            // Hide game over screen
            gameOverScreen.style.display = 'none';
            
            // Reset UI
            scoreElement.textContent = '0';
            speedElement.textContent = '1';
            speedElement.style.transform = '';
            speedElement.style.color = '';
            
            // Restart game loop
            requestAnimationFrame(gameLoop);
        }

        // Game loop
        function gameLoop(timestamp) {
            if (!gameState.isPlaying) return;
            
            gameState.frameCount++;
            
            // Update obstacles
            updateObstacles();
            
            // Create new obstacles with dynamic timing
            const currentTime = timestamp || 0;
            const obstacleInterval = Math.max(1000 - (gameState.speed * 50), 300); // Minimum 300ms between obstacles
            
            if (currentTime - gameState.lastObstacleTime > obstacleInterval) {
                createObstacle();
                gameState.lastObstacleTime = currentTime;
            }
            
            // Increase speed over time (every 10 seconds)
            if (currentTime - gameState.lastSpeedIncrease > 10000) {
                gameState.speed++;
                gameState.gameSpeed = 2 + (gameState.speed * 0.2);
                gameState.lastSpeedIncrease = currentTime;
                
                // Update UI with animation
                speedElement.style.transform = 'scale(1.5)';
                speedElement.style.color = '#ffff00';
                setTimeout(() => {
                    speedElement.style.transform = 'scale(1)';
                    speedElement.style.color = '#00ff88';
                }, 300);
            }
            
            // Update score based on speed
            gameState.score += Math.floor(gameState.speed * 0.1);
            
            // Update UI
            scoreElement.textContent = Math.floor(gameState.score);
            speedElement.textContent = gameState.speed;
            
            // Continue the game loop
            requestAnimationFrame(gameLoop);
        }

        // Start game loop using requestAnimationFrame for better performance
        requestAnimationFrame(gameLoop);

        // Initial obstacle spawn
        setTimeout(() => {
            if (gameState.isPlaying) createObstacle();
        }, 2000);