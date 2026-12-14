import type { ReactNode } from "react";

export type TerminalEntry = {
    id: number;
    command:string;
    output:ReactNode[];
};

export type TerminalContext = {
    clear: () => void;
    download: ()=> void;
};

export type TerminalCommand = (
    args: string[],
    context: TerminalContext
) => ReactNode[] | null;