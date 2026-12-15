import type { ReactNode } from "react";

export type TerminalEntry = {
    id: number;
    command:string;
    output:ReactNode[];
};

export type Difficulty = "easy"|"normal"|"hard";

export type TerminalContext = {
    clear: () => void;
    download: ()=> void;
    exitGame: ()=> void;
    startGame:(Game:ReactNode)=>void;
};

export type TerminalCommand = (
    args: string[],
    context: TerminalContext
) => ReactNode[] | null;