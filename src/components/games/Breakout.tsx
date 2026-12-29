"use client"

import { createBreakoutSession,
         submitBreakoutHighscore
 } from "@/lib/api/highscore-client";
import { useEffect,useRef, useState } from "react";
import { Heart } from "lucide-react";

type BreakoutProps = {
    onExit: () => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const PADDLE_WIDTH = 110;
const PADDLE_HEIGHT = 12;
const PADDLE_SPEED = 7;

const BALL_RADIUS = 6;
const BALL_SPEED_X = 2;
const BALL_SPEED_Y = -2;

const MAX_BOUNCE_ANGLE = Math.PI / 3;
const BALL_SPEED = 4;

const BRICK_ROWS = 5;
const BRICK_COLUMNS = 10;
const BRICK_WIDTH = 64;
const BRICK_HEIGHT = 20;
const BRICK_GAP = 8;
const BRICK_TOP = 60;

type Brick = {
    x: number;
    y: number;
    points: number;
    active: boolean;
};

export default function Breakout({onExit}:BreakoutProps){
    const canvasRef = useRef<HTMLCanvasElement>(null);

      const paddleRef = useRef({
        x: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
        y: CANVAS_HEIGHT - 40,
    });

    const ballRef = useRef({
        x: CANVAS_WIDTH / 2,
        y: CANVAS_HEIGHT - 60,
        dx: BALL_SPEED_X,
        dy: BALL_SPEED_Y,
    });

    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const sessionRequestInProgress = useRef(false);

    const scoreRef = useRef(0);
    const scoreSubmittedRef = useRef(false);

    const [scoreSubmitStatus, setScoreSubmitStatus] = useState<
    "idle" | "submitting" | "success" | "error"
    >("idle");

    const [isCreatingSession, setIsCreatingSession] = useState(false);

    const [initials, setInitials] = useState(["", "", ""]);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [sessionError, setSessionError] = useState("");
    const [hasStarted, setHasStarted] = useState(false);
    const hasStartedRef = useRef(false);

    const [won, setWon] = useState(false);
    const wonRef = useRef(false);

    const [score, setScore] = useState(0);
    const bricksRef = useRef<Brick[]>(createBricks());

    const [lives, setLives] = useState(3);
    const [gameOver, setGameOver] = useState(false);

    const livesRef = useRef(3);
    const gameOverRef = useRef(false);


    useEffect(() => {
    if (!hasStarted) {
        inputRefs.current[0]?.focus();
    }
    }, [hasStarted]);

    const handleInitialsSubmit = async () => {
        const player = initials.join("");

    if (!/^[A-Z]{3}$/.test(player)) return;
    if (sessionRequestInProgress.current) return;

    sessionRequestInProgress.current = true;
    setIsCreatingSession(true);
    setSessionError("");

    try {
        const newSessionId = await createBreakoutSession(player);

        setSessionId(newSessionId);
        hasStartedRef.current = true;
        setHasStarted(true);
    } catch (error) {
        console.error("Breakout-Session konnte nicht erstellt werden:", error);
        setSessionError("Spielsession konnte nicht erstellt werden. Bitte erneut versuchen.");
    } finally {
        sessionRequestInProgress.current = false;
        setIsCreatingSession(false);
    }
    };

    function createBricks(): Brick[] {
        const bricks: Brick[] = [];
        const totalWidth =
            BRICK_COLUMNS * BRICK_WIDTH +
            (BRICK_COLUMNS - 1) * BRICK_GAP;

        const startX = (CANVAS_WIDTH - totalWidth) / 2;

        for (let row = 0; row < BRICK_ROWS; row++) {
            for (let column = 0; column < BRICK_COLUMNS; column++) {
                bricks.push({
                    x: startX + column * (BRICK_WIDTH + BRICK_GAP),
                    y: BRICK_TOP + row * (BRICK_HEIGHT + BRICK_GAP),
                    points: (BRICK_ROWS - row) * 10,
                    active: true,
                });
            }
        }

        return bricks;
    }

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");

        if(!canvas||!ctx) return;

        const keys = {
            left:false,
            right: false,
        };

        let animationFrame: number;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.code === "KeyA") {
                keys.left = true;
                event.preventDefault();
            }

            if (event.code === "KeyD") {
                keys.right = true;
                event.preventDefault();
            }

            if (event.key === "Escape") {
                onExit();
            }
        };

        const handleKeyUp = (event: KeyboardEvent) => {
            if (event.code === "KeyA") keys.left = false;
            if (event.code === "KeyD") keys.right = false;
        };

        const update = () => {
            if (
                !hasStartedRef.current
                || gameOverRef.current
                ||wonRef.current) return;
            const paddle = paddleRef.current;

            if (keys.left) {
                paddle.x -= PADDLE_SPEED;
            }

            if (keys.right) {
                paddle.x += PADDLE_SPEED;
            }

            const ball = ballRef.current;

            const previousY = ball.y;
            // Ball bewegen
            ball.x += ball.dx;
            ball.y += ball.dy;

            // Ball lost
            if (ball.y - BALL_RADIUS > CANVAS_HEIGHT) {
                livesRef.current -= 1;
                setLives(livesRef.current);

                if (livesRef.current <= 0) {
                    gameOverRef.current = true;
                    setGameOver(true);
                    return;
                }

                // Paddle zurücksetzen
                paddleRef.current.x =
                    (CANVAS_WIDTH - PADDLE_WIDTH) / 2;

                // Ball zurücksetzen
                ball.x = CANVAS_WIDTH / 2;
                ball.y = CANVAS_HEIGHT - 60;
                ball.dx = BALL_SPEED_X;
                ball.dy = BALL_SPEED_Y;

                return;
            }

            // Linke und rechte Wand
            if (
                ball.x - BALL_RADIUS <= 0 ||
                ball.x + BALL_RADIUS >= CANVAS_WIDTH
            ) {
                ball.dx *= -1;
            }

            // Obere Wand
            if (ball.y <= 0) {
                ball.dy *= -1;
            }
            //PaddleKollision
            if (
                ball.dy > 0 &&
                previousY + BALL_RADIUS <= paddle.y &&
                ball.y + BALL_RADIUS >= paddle.y &&
                ball.x + BALL_RADIUS >= paddle.x &&
                ball.x - BALL_RADIUS <= paddle.x + PADDLE_WIDTH
            ) {
                ball.y = paddle.y - BALL_RADIUS;

                const hitPosition =
                    (ball.x - (paddle.x + PADDLE_WIDTH / 2)) /
                    (PADDLE_WIDTH / 2);

                const angle = hitPosition * MAX_BOUNCE_ANGLE;

                ball.dx = BALL_SPEED * Math.sin(angle);
                ball.dy = -BALL_SPEED * Math.cos(angle);
            }
            //BrickKollsion
            for (const brick of bricksRef.current){
                if(!brick.active) continue;

                if(
                    ball.x + BALL_RADIUS >= brick.x &&
                    ball.x - BALL_RADIUS <= brick.x + BRICK_WIDTH &&
                    ball.y + BALL_RADIUS >= brick.y &&
                    ball.y - BALL_RADIUS <= brick.y + BRICK_HEIGHT
                ){
                    brick.active = false;

                    scoreRef.current += brick.points;
                    setScore(scoreRef.current);
                    
                    if(bricksRef.current.every((brick) => !brick.active)) {
                        wonRef.current = true;
                        setWon(true);
                        return;
                    }
                    ball.dy *= -1;
                    break;
                }

            }
            paddle.x = Math.max(
                0,
                Math.min(CANVAS_WIDTH - PADDLE_WIDTH, paddle.x)
            );
        };
         const draw = () => {
            ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
            //Bricks
            bricksRef.current.forEach((brick, index) => {
                if(!brick.active) return;

                const row = Math.floor(index/BRICK_COLUMNS);

                const colors = [
                    "#ff6b6b",
                    "#ff9f43",
                    "#feca57",
                    "#78dba9",
                    "#54a0ff",
                ];

                ctx.fillStyle = colors[row];
                ctx.fillRect(brick.x,
                    brick.y,
                    BRICK_WIDTH,
                    BRICK_HEIGHT
                );
            })
            // Paddle
            ctx.fillStyle = "#78dba9";
            ctx.fillRect(
                paddleRef.current.x,
                paddleRef.current.y,
                PADDLE_WIDTH,
                PADDLE_HEIGHT
            );
            //Ball
            ctx.beginPath();
            ctx.arc(
                ballRef.current.x,
                ballRef.current.y,
                BALL_RADIUS,
                0,
                Math.PI*2
                );
                ctx.fillStyle = "#ffffff";
                ctx.fill();
                ctx.closePath();
            };

        const gameLoop = () => {
            update();
            draw();

            animationFrame = requestAnimationFrame(gameLoop);
        };

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        gameLoop();

        return () => {
            cancelAnimationFrame(animationFrame);
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, [onExit,hasStarted]);

    useEffect(() => {
            if ((!gameOver && !won) || !sessionId || scoreSubmittedRef.current) {
                return;
            }

            scoreSubmittedRef.current = true;
            setScoreSubmitStatus("submitting");

            void submitBreakoutHighscore(
                {
                    player: initials.join(""),
                    score: scoreRef.current,
                },
                sessionId
            )
                .then(() => {
                    setScoreSubmitStatus("success");
                })
                .catch((error) => {
                    console.error("Breakout-Highscore konnte nicht gespeichert werden:", error);
                    setScoreSubmitStatus("error");
                });
        }, [gameOver, won, sessionId, initials]);

    const restartGame = () => {
        livesRef.current = 3;
        gameOverRef.current = false;

        setLives(3);
        setGameOver(false);

        wonRef.current = false;
        setWon(false);

        bricksRef.current = createBricks();

        scoreRef.current = 0;
        scoreSubmittedRef.current = false;
        setScoreSubmitStatus("idle");

        paddleRef.current.x =
            (CANVAS_WIDTH - PADDLE_WIDTH) / 2;

        ballRef.current.x = CANVAS_WIDTH / 2;
        ballRef.current.y = CANVAS_HEIGHT - 60;
        ballRef.current.dx = BALL_SPEED_X;
        ballRef.current.dy = BALL_SPEED_Y;
    };
    return (
        <>
            <div className="flex items-start gap-2">
                {Array.from({ length: 3 }).map((_, index) => (
                    <Heart
                        key={index}
                        size={20}
                        fill={index < lives ? "#78dba9" : "none"}
                        color="#78dba9"
                    />
                ))}
            </div>
            <div className="w-full flex flex-col items-center gap-4">
                <div className="flex justify-between w-full max-w-4xl text-[#78dba9]">
                    <span>BREAKOUT</span>
                    <span>SCORE: {score}</span>
                </div>
                {!hasStarted && (
                <div className="flex flex-col items-center gap-3">
                    <p className="text-[#78dba9]">ENTER YOUR INITIALS</p>

                    <div className="flex justify-center gap-2">
            {initials.map((letter, index) => (
                                <input
                                    key={index}
                                    disabled={isCreatingSession}
                                    ref={(element) => {
                                        inputRefs.current[index] = element;
                                    }}
                                    type="text"
                                    maxLength={1}
                                    value={letter}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                            e.preventDefault();
                                            void handleInitialsSubmit();
                                        }

                                        if (e.key === "Backspace") {
                                            e.preventDefault();

                                            if (initials[index]) {
                                                setInitials((prev) => {
                                                    const updated = [...prev];
                                                    updated[index] = "";
                                                    return updated;
                                                });
                                            } else if (index > 0) {
                                                setInitials((prev) => {
                                                    const updated = [...prev];
                                                    updated[index - 1] = "";
                                                    return updated;
                                                });

                                                inputRefs.current[index - 1]?.focus();
                                            }
                                        }
                                    }}
                                    onChange={(e) => {
                                        const value = e.target.value
                                            .toUpperCase()
                                            .replace(/[^A-Z]/g, "");

                                        const updated = [...initials];
                                        updated[index] = value;
                                        setInitials(updated);

                                        if (value && index < 2) {
                                            inputRefs.current[index + 1]?.focus();
                                        }
                                    }}
                                    className="arcade-input w-12 h-14 text-center text-2xl font-mono
                                        bg-[#07120D] text-[#78DBA9]
                                        border-2 border-[#78DBA9] rounded-sm
                                        focus:outline-none focus:animate-pulse
                                        focus:shadow-[0_0_12px_#78DBA9]"
                                />
                                
                            ))}
                        </div>
                            {isCreatingSession ? (
                                    <p>STARTING...</p>
                                ) : (
                                    <span>PRESS ENTER TO START</span>
                                )}

                        {sessionError && (
                            <p role="alert" className="text-sm text-red-400">
                                {sessionError}
                            </p>
                        )}

                    </div>
                )}
                {hasStarted&&(<canvas
                    ref={canvasRef}
                    width={CANVAS_WIDTH}
                    height={CANVAS_HEIGHT}
                    className="w-full max-w-[min(800px,calc((100dvh-180px)*4/3))] h-auto rounded-lg border border-[#263c2e] bg-[#050a07]"
                />)}

                {gameOver && (
                    <div className="text-center text-[#78dba9]">
                        <h2 className="text-2xl font-bold">GAME OVER</h2>
                        <p className="text-sm">All lives lost!</p>
                        {scoreSubmitStatus === "submitting" && (
                            <p>SUBMITTING SCORE...</p>
                        )}

                        {scoreSubmitStatus === "success" && (
                            <p>SCORE SAVED!</p>
                        )}

                        {scoreSubmitStatus === "error" && (
                            <p role="alert">COULD NOT SAVE SCORE.</p>
                        )}
                    </div>
                )}

                {won && (
                    <div className="text-center text-[#78dba9]">
                        <h2 className="text-2xl font-bold">YOU WIN!</h2>
                        <p className="text-sm">All bricks destroyed!</p>
                        {scoreSubmitStatus === "submitting" && (
                            <p>SUBMITTING SCORE...</p>
                        )}

                        {scoreSubmitStatus === "success" && (
                            <p>SCORE SAVED!</p>
                        )}

                        {scoreSubmitStatus === "error" && (
                            <p role="alert">COULD NOT SAVE SCORE.</p>
                        )}
                    </div>
                )}

                {(gameOver||won) && (
                    <button
                        onClick={restartGame}
                        className="rounded border border-[#263c2e] px-4 py-2 text-[#78dba9] hover:bg-[#263c2e]"
                    >
                        Restart
                    </button>
                )}

                <button
                    onClick={onExit}
                    className="rounded border border-[#263c2e] px-4 py-2 text-[#78dba9] hover:bg-[#263c2e]"
                >
                    Exit Game
                </button>
            </div>
        </>
    );
}