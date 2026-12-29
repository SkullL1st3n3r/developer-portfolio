"use client"
import { useEffect, useRef, useState } from "react";
import type {Difficulty} from "../../lib/terminal/types"
import { submitHighscore,createHighscoreSession } from "@/lib/api/highscore-client";
type PongProps = {
    localMode: boolean;
    difficulty:Difficulty;
    onExit : () => void
};
export default function Pong({localMode,difficulty, onExit}: PongProps) {
    const startGameRef = useRef<() => void>(() => {});
    const restartGameRef = useRef<() => void>(() => {});
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const inputRefs =  useRef<(HTMLInputElement|null)[]>([]);
    const sessionRequestInProgress = useRef(false);

    const touchControls = useRef({
    leftUp: false,
    leftDown: false,
    rightUp: false,
    rightDown: false
    });

    const [hasStarted, setHasStarted] = useState(false);
    const [isGameOver, setIsGameOver] = useState(false);
    const [initials,setInitials] = useState(["","",""]);
    const [sessionMatch, setSessionMatch] = useState(0);
    const [highscore,setHighscore] = useState(0);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [sessionError, setSessionError] = useState("");

    useEffect(() => {
        if (sessionMatch === 0) {
            inputRefs.current[0]?.focus();
        }
    }, [sessionMatch]);

    const handleInitialsSubmit = async () => {
    const player = initials.join("");

    if (!/^[A-Z]{3}$/.test(player)) return;
    if (sessionRequestInProgress.current) return;

    sessionRequestInProgress.current = true;
    setSessionError("");

    try {
        if (!localMode) {
            const newSessionId = await createHighscoreSession(
                player,
                difficulty
            );

            setSessionId(newSessionId);
        }

        setSessionMatch(prev => prev + 1);
    } catch (error) {
        console.error("Spielsession konnte nicht erstellt werden:", error);
        setSessionError(
            "Spielsession konnte nicht erstellt werden. Bitte erneut versuchen."
        );
    } finally {
        sessionRequestInProgress.current = false;
    }
    };

    useEffect(()=>{
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d");

        if(!canvas||!ctx) {
            return;}
        const width = canvas.width;
        const height = canvas.height;

        //Spielekonstanten
        const speedIncrease = 1.05;
        const paddleWidth = 8;
        const paddleHeight = 70;
        const paddleSpeed = 360;
        const ballRadius = 7;
        //Score
        let leftscore = 0;
        let rightscore = 0;
        let gameRunning = true;
        let finishingGame = false;
        //Highscore
        let totalscore = 0;
        //CPU difficulty
        const difficultySettings = {
            easy: {
                aiSpeed: 180,
                reactionDelay: 0.35,
                accuracy: 60
            },
            normal:{
                aiSpeed:250,
                reactionDelay: 0.2,
                accuracy: 20
            },
            hard:{
                aiSpeed:290,
                reactionDelay: 0.14,
                accuracy: 65
            }
        }
        const startGame = () => {
            setHasStarted(true);
            gameRunning = true;
        }
        startGameRef.current = startGame;
        const resetBall =(direction : number)=>{
            const speed = 300;
            const angle = (Math.random()* 50-25)*(Math.PI / 180);
            ball.x = width / 2;
            ball.y = height / 2;
            ball.vx = Math.cos(angle) * speed * direction;
            ball.vy = Math.sin(angle) * speed;

        }
        let aiReactionTimer = 0;
        const settings = difficultySettings[difficulty];
        let aiTargetY = height / 2 - paddleHeight / 2;
        let aiError = (Math.random() * 2 - 1) * settings.accuracy;
        
        //SpieleObjekte
        const leftPaddle = {
            x:20,
            y: height/2 -paddleHeight/2
        }
        const rightPaddle = {
            x: width - 28,
            y: height / 2 - paddleHeight / 2,
        }

        const ball = {
            x: width / 2,
            y: height / 2,
            vx: 0,
            vy: 0,
        };
        resetBall(Math.random() < 0.5 ? -1 : 1);
        const finishGame = async () => {
            if(finishingGame) return;
            finishingGame = true;
            gameRunning = false;
            setIsGameOver(true);
            totalscore = leftscore - rightscore;

            const newHighscore = highscore + totalscore;
            setHighscore(prev => newHighscore);
            localStorage.setItem("pongScore",String(totalscore));
            if(!localMode && newHighscore >= 0&&sessionId) {
                try{
                    await submitHighscore({
                        player: initials.join(""),
                        difficulty,
                        score: newHighscore
                    },
                sessionId);
                } catch(error){
                    console.error("Highscore-Übertragung fehlgeschlagen:", error);
                }
            }
            else if (!localMode && newHighscore >= 0) {
                console.error("Highscore kann ohne gültige Session nicht übertragen werden.");
            }

            finishingGame = false;
        }
        const keys = new Set<string>();

        const restartGame = () => {
            if(!gameRunning){
                    gameRunning = true;
                    setIsGameOver(false);
                    setSessionMatch(prev => prev+1);
                    leftscore = 0;
                    rightscore = 0;
                }
        }
        restartGameRef.current = restartGame;

        const handleKeyDown = (event:KeyboardEvent) => {
            if(
                ["KeyW","KeyS","ArrowUp","ArrowDown"].includes(event.code)
            ){
                event.preventDefault();
                keys.add(event.code);
            }else if (event.code ==="Space"){
                event.preventDefault();
                restartGame();
            }else if (event.code === "Escape"){
                        event.preventDefault();
                        onExit();
            }
        };
        const handleKeyUp = (event:KeyboardEvent) => {
            keys.delete(event.code);
        };
        canvas.focus();

        window.addEventListener("keydown",handleKeyDown);
        window.addEventListener("keyup",handleKeyUp);

        let animationFrame: number;
        let previousTime = 0;

        //Spielobjekte zeichnen
        const draw = () => {
            ctx.fillStyle = "#050a07";
            ctx.fillRect(0, 0, width, height);

            // Mittellinie
            ctx.strokeStyle = "#355542";
            ctx.setLineDash([8, 8]);
            ctx.beginPath();
            ctx.moveTo(width / 2, 0);
            ctx.lineTo(width / 2, height);
            ctx.stroke();
            ctx.setLineDash([]);
            //Score
            ctx.fillStyle = "#78dba9";
            ctx.font = "32px monospace";
            ctx.textAlign = "center";

            ctx.fillText(String(leftscore), width *0.25,45);
            ctx.fillText(String(rightscore),width *0.75,45);

            // Schläger
            ctx.fillStyle = "#78dba9";

            ctx.fillRect(
                leftPaddle.x,
                leftPaddle.y,
                paddleWidth,
                paddleHeight
            );

            ctx.fillRect(
                rightPaddle.x,
                rightPaddle.y,
                paddleWidth,
                paddleHeight
            );

            // Ball
            ctx.beginPath();
            ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
            ctx.fill();

            //Endscreen
            if(!gameRunning){
                ctx.fillStyle = "#050a07";
                ctx.fillRect(0, 0, width, height);

                ctx.fillStyle = "#78dba9";
                ctx.font = "48px chiller";
                ctx.textAlign = "center";
                let endtext:string = "No Winners here!";
                if(!localMode){
                    if(rightscore >= 5){
                        endtext = "CPU won!!!";
                    }
                    else if(leftscore>=5){
                       endtext = "YOU won!!!";
                    }
                    else{
                        endtext ="WHO won???";
                    }
                }
                else{
                    if(rightscore >= 5){
                         endtext = "Player 2 won!!!";
                    }
                    else if(leftscore>=5){
                         endtext = "Player 1 won!!!";
                    }
                }
                ctx.fillText(endtext, width * 0.5, height * 0.5);
            }
        };
        //AiError
        const resetAiError = () => {
            aiError = (Math.random() * 2 - 1) * settings.accuracy;
        };
       //predict Ball at rightpaddle 
        const predictBallY = () => {
            if (ball.vx <= 0) return height / 2;

            const timeToPaddle =
                (rightPaddle.x - ballRadius - ball.x) / ball.vx;

            let predictedY = ball.y + ball.vy * timeToPaddle;

            const minY = ballRadius;
            const maxY = height - ballRadius;

            // Wandreflexionen berücksichtigen
            while (predictedY < minY || predictedY > maxY) {
                if (predictedY < minY) {
                    predictedY = minY + (minY - predictedY);
                } else {
                    predictedY = maxY - (predictedY - maxY);
                }
            }

            return predictedY;
            };
        // Update Game
        const update = (deltaTime: number) =>{
            if(keys.has("KeyW") ||touchControls.current.leftUp) {
                leftPaddle.y -= paddleSpeed * deltaTime;
            }

            if (keys.has("KeyS")||touchControls.current.leftDown) {
                leftPaddle.y += paddleSpeed * deltaTime;
            }
              if (localMode) {
                if (keys.has("ArrowUp")|| touchControls.current.rightUp) {
                    rightPaddle.y -= paddleSpeed * deltaTime;
                }

                if (keys.has("ArrowDown")||touchControls.current.rightDown) {
                    rightPaddle.y += paddleSpeed * deltaTime;
                }
            }  else {
                    aiReactionTimer += deltaTime;

                    if (aiReactionTimer >= settings.reactionDelay) {

                        const targetBallY =
                            difficulty === "hard"
                                ? predictBallY()
                                : ball.y;

                        aiTargetY = Math.max(
                            0,
                            Math.min(
                                height - paddleHeight,
                                targetBallY - paddleHeight / 2 + aiError
                            )
                        );

                        aiReactionTimer = 0;
                    }

                    const difference = aiTargetY - rightPaddle.y;

                    rightPaddle.y +=
                        Math.sign(difference) *
                        Math.min(Math.abs(difference), settings.aiSpeed * deltaTime);
                }
            //DO NOT Escape canvas
            leftPaddle.y = Math.max(0,Math.min(height-paddleHeight,leftPaddle.y));

            rightPaddle.y = Math.max(0,Math.min(height-paddleHeight,rightPaddle.y));

            //Ball movement
            ball.x += ball.vx * deltaTime;
            ball.y += ball.vy * deltaTime;
            //Walls top, bottom
            if(ball.y- ballRadius <= 0){
                ball.y = ballRadius;
                ball.vy = Math.abs(ball.vy);
            }

            if (ball.y+ballRadius >= height) {
                ball.y = height- ballRadius;
                ball.vy = -Math.abs(ball.vy);
            }

            //kollision mit linken Schläger
            if(
                ball.vx<0 &&
                ball.x-ballRadius <= leftPaddle.x + paddleWidth &&
                ball.x+ballRadius >= leftPaddle.x &&
                ball.y+ballRadius >= leftPaddle.y &&
                ball.y-ballRadius <= leftPaddle.y + paddleHeight
                ){
                    ball.x = leftPaddle.x + paddleWidth + ballRadius;
                    ball.vx = Math.abs(ball.vx);

                    const impact = 
                                (ball.y -(leftPaddle.y + paddleHeight/2))/
                                (paddleHeight/2);
                    ball.vy = impact *350;
                    // Ball beschleunigen
                    ball.vx *= speedIncrease;
                    ball.vy *= speedIncrease;
                }

            //kollision mit rechtem Schläger
            if(
                ball.vx>0 &&
                ball.x+ballRadius >= rightPaddle.x &&
                ball.x-ballRadius <= rightPaddle.x + paddleWidth &&
                ball.y+ballRadius >= rightPaddle.y &&
                ball.y-ballRadius <= rightPaddle.y + paddleHeight
                ){
                    ball.x = rightPaddle.x - ballRadius;
                    ball.vx = -Math.abs(ball.vx);

                    const impact = 
                                (ball.y -(rightPaddle.y + paddleHeight/2))/
                                (paddleHeight/2);
                    ball.vy = impact *350;
                    // Ball beschleunigen
                    ball.vx *= speedIncrease;
                    ball.vy *= speedIncrease;
                }
            // Ball hat das Spielfeld verlassen: neue Runde
            if (ball.x < -ballRadius ) {
                rightscore++;
                if(rightscore>=5){
                    finishGame();
                }
                resetBall(1);
                resetAiError();
            }
            else if ( ball.x > width + ballRadius){
                leftscore++;
                if(leftscore >= 5){
                    finishGame();
                }
                resetBall(-1);
                resetAiError();
            }
        };
        const gameLoop = (time:number) =>{
            const deltaTime = previousTime
                 ? Math.min((time-previousTime)/1000,0.032)
                 :0;

                 previousTime = time;

                 if(gameRunning&&hasStarted){
                 update(deltaTime);
                 }

                 draw();

                 animationFrame = requestAnimationFrame(gameLoop);
        };
        animationFrame = requestAnimationFrame(gameLoop);

        return()=>{
            cancelAnimationFrame(animationFrame);
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };

    },[localMode,sessionMatch,hasStarted,sessionId,difficulty]);
    return(<div>{sessionMatch ===0 &&(<><div className="flex gap-2 justify-center">
                                    {initials.map((letter, index) => (
                                        <input
                                            key={index}
                                            ref = {(element) =>{
                                                inputRefs.current[index] = element;
                                            }}
                                            type="text"
                                            maxLength={1}
                                            value={letter}
                                            onKeyDown={(e) => {
                                                            if (e.key === "Enter") {
                                                                void handleInitialsSubmit();
                                                            }
                                                            if (e.key === "Backspace") {
                                                            e.preventDefault();

                                                            if (initials[index]) {
                                                                setInitials(prev => {
                                                                    const updated = [...prev];
                                                                    updated[index] = "";
                                                                    return updated;
                                                                });
                                                            } else if (index > 0) {
                                                                setInitials(prev => {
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
                                                    focus:outline-none focus:animate-pulse focus:shadow-[0_0_12px_#78DBA9]"
                                        />
                                    ))}
                                </div>
                                {sessionError && (
            <p
                role="alert"
                className="mt-3 text-center text-sm text-red-400"
            >
                {sessionError}
            </p>
        )}
        </>
        )}
        {sessionMatch >0 &&(
        <div className="my-4 rounded-lg border border-[#263c2e] bg-[#141c16] p-4">
            <div className="mb-3 flex justify-between text-[#78dba9]">
                <span>press 'esc' to stop the game</span>
                <span>PONG</span>
                <span>{localMode ? "LOCAL 2P" : "VS COMPUTER"}{`[${localMode?"LOCAL":difficulty.toUpperCase()}]`}</span>
            </div>

            <div className="relative w-full overflow-hidden rounded border border-[#355542]">
                <canvas
                    ref={canvasRef}
                    width={800}
                    height={450}
                    tabIndex={0}
                    aria-label="Pong game"
                    className="block w-full h-auto outline-none"
                />
                {!hasStarted && !isGameOver && (
                    <button
                        type="button"
                        onClick={()=>startGameRef.current()}
                        className="absolute inset-0 z-20 flex items-center justify-center
                                text-[#78dba9] text-2xl font-mono
                                bg-[#050a07]/80 hover:bg-[#050a07]/60
                                touch-manipulation"
                    >
                        ▶ START GAME
                    </button>
                )}
                <div className="touch-controls absolute inset-0 grid grid-cols-2 pointer-events-none">
                    {/* Player 1 */}
                    <div className="grid grid-rows-2 place-items-center pointer-events-none">
                        <button
                            type="button"
                            aria-label="Player 1 nach oben"
                            className="flex items-start justify-center pt-4 text-5xl
                                        w-full h-full pointer-events-auto
                                        text-[#78dba9]/20 hover:text-[#78dba9]/60
                                        active:bg-[#78dba9]/10 active:text-[#78dba9]
                                        touch-none select-none"
                            onPointerDown={() => {
                                touchControls.current.leftUp = true;
                            }}
                            onPointerUp={() => {
                                touchControls.current.leftUp = false;
                            }}
                            onPointerLeave={() => {
                                touchControls.current.leftUp = false;
                            }}
                            onPointerCancel={() => {
                                touchControls.current.leftUp = false;
                            }}
                        >
                            ▲
                        </button>

                        <button
                            type="button"
                            aria-label="Player 1 nach unten"
                            className="flex items-start justify-center pt-4 text-5xl
                                        w-full h-full pointer-events-auto
                                        text-[#78dba9]/20 hover:text-[#78dba9]/60
                                        active:bg-[#78dba9]/10 active:text-[#78dba9]
                                        touch-none select-none"
                            onPointerDown={() => {
                                touchControls.current.leftDown = true;
                            }}
                            onPointerUp={() => {
                                touchControls.current.leftDown = false;
                            }}
                            onPointerLeave={() => {
                                touchControls.current.leftDown = false;
                            }}
                            onPointerCancel={() => {
                                touchControls.current.leftDown = false;
                            }}
                        >
                            ▼
                        </button>
                    </div>

                    {/* Player 2 – nur im lokalen Modus */}
                    {localMode && (
                        <div className="grid grid-rows-2 place-items-center pointer-events-none">
                            <button
                                type="button"
                                aria-label="Player 2 nach oben"
                                className="flex items-start justify-center pt-4 text-4xl
                                        w-full h-full pointer-events-auto
                                        text-[#78dba9]/20 hover:text-[#78dba9]/60
                                        active:bg-[#78dba9]/10 active:text-[#78dba9]
                                        touch-none select-none"
                                onPointerDown={() => {
                                    touchControls.current.rightUp = true;
                                }}
                                onPointerUp={() => {
                                    touchControls.current.rightUp = false;
                                }}
                                onPointerLeave={() => {
                                    touchControls.current.rightUp = false;
                                }}
                                onPointerCancel={() => {
                                    touchControls.current.rightUp = false;
                                }}
                            >
                                ▲
                            </button>

                            <button
                                type="button"
                                aria-label="Player 2 nach unten"
                                className="flex items-end justify-center pb-4 text-4xl
                                        w-full h-full pointer-events-auto
                                        text-[#78dba9]/20 hover:text-[#78dba9]/60
                                        active:bg-[#78dba9]/10 active:text-[#78dba9]
                                        touch-none select-none"
                                onPointerDown={() => {
                                    touchControls.current.rightDown = true;
                                }}
                                onPointerUp={() => {
                                    touchControls.current.rightDown = false;
                                }}
                                onPointerLeave={() => {
                                    touchControls.current.rightDown = false;
                                }}
                                onPointerCancel={() => {
                                    touchControls.current.rightDown = false;
                                }}
                            >
                                ▼
                            </button>
                        </div>
                    )}
                </div>
                {isGameOver && (
                        <button
                            type="button"
                            onClick={() => restartGameRef.current()}
                            className="absolute inset-0 z-20 flex items-end justify-center
                                    text-[#78dba9] text-xl font-mono
                                    bg-[#050a07]/30 touch-manipulation"
                        >
                            TAP/SPACE TO CONTINUE
                        </button>
                    )}
            </div>
            <div className="mt-3 flex justify-between text-xs text-[#82988a]">
                <span>PLAYER 1: W / S</span>
                <span>{localMode ? "PLAYER 2: ↑ / ↓" : "OPPONENT: CPU"}</span>
            </div>
        </div>)}
        </div>
    );
}