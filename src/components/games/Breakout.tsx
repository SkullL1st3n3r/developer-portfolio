"use client"

import { useEffect,useRef, useState } from "react"

type BreakoutProps = {
    onExit: () => void;
}

const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const PADDLE_WIDTH = 110;
const PADDLE_HEIGHT = 12;
const PADDLE_SPEED = 7;

export default function Breakout({onExit}:BreakoutProps){
    const canvasRef = useRef<HTMLCanvasElement>(null);

      const paddleRef = useRef({
        x: (CANVAS_WIDTH - PADDLE_WIDTH) / 2,
        y: CANVAS_HEIGHT - 40,
    });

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
            const paddle = paddleRef.current;

            if (keys.left) {
                paddle.x -= PADDLE_SPEED;
            }

            if (keys.right) {
                paddle.x += PADDLE_SPEED;
            }

            paddle.x = Math.max(
                0,
                Math.min(CANVAS_WIDTH - PADDLE_WIDTH, paddle.x)
            );
        };
         const draw = () => {
            ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

            // Paddle
            ctx.fillStyle = "#78dba9";
            ctx.fillRect(
                paddleRef.current.x,
                paddleRef.current.y,
                PADDLE_WIDTH,
                PADDLE_HEIGHT
            );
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
    }, [onExit]);
    return (
        <div className="w-full flex flex-col items-center gap-4">
            <canvas
                ref={canvasRef}
                width={CANVAS_WIDTH}
                height={CANVAS_HEIGHT}
                className="w-full rounded-lg border border-[#263c2e] bg-[#050a07]"
            />

            <button
                onClick={onExit}
                className="rounded border border-[#263c2e] px-4 py-2 text-[#78dba9] hover:bg-[#263c2e]"
            >
                Exit Game
            </button>
        </div>
    );
}