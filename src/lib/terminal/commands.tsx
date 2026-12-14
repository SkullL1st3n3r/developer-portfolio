import type { ReactNode } from "react";
import Pong from "@/components/games/Pong";
import type {TerminalCommand, TerminalContext} from "./types";

const commands: Record<string,TerminalCommand> = {

    help: () => [
        "Commands you can use:",
        " help\t\t- Show available commands",
        " about\t\t- About me",
        " skills\t\t- My abilities ",
        " projects\t- My projects",
        " contact\t- Contact Information",
        " clear \t\t- clear terminal",
    ],

    whoami: () =>[
        "visitor@portfolio",
        "Mathematical-Technical Software-Developer",
    ],

    about: () => [
        "Hello! I'm Konrad Jonathan Koprek,a Software Developer from Germany.",
        "I completed my apprenticeship in June 2026 and am therefore now a qualified 'Mathematical technical software developer'.",
        "I'm SAP Certified - Back-End Developer - ABAP Cloud.",
        "I'm interested in backend development and software architecture.",
        "I'm also experienced in full-stack development,",
        "as described in my Erfahrungsbericht.pdf (Type 'download' to download).",
        "My Areas of interest are mainly software development and game development."
    ],

    skills: () => [
        "Languages: Java, C#, TypeScript, JavaScript",
        "Backend:   .NET, ASP.NET, SAP ABAP",
        "Frontend:  React, Next.js, HTML, CSS",
        "Database:  SQL",
        "Other:     Git, OOP, REST APIs"
    ],

    projects: () => [
        "Project directory:",
        "  [YOURE AT] My Personal Portfolio",
        "  [COMING SOON] Unity Game",
        "  [PREVIOUS PROJECTS] type 'download' to download experienceReport.pdf"
    ],
//TODO: XING Hinzufügen!!
    contact: () => [
        "Name:\t\tKonrad Jonathan Koprek",
                    "E-mail:\t\tkoprek130@gmail.com",
                    <span className="flex gap-4">
                      <span className="w-21 shrink-0">GitHub:</span>          
                    <a
                          href="https://github.com/SkullL1st3n3r"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#78dba9] underline"
                      >
                          GitHub
                      </a></span>,
                    <span className="flex gap-4">
                      <span className="w-21 shrink-0">Linked-In:</span>          
                    <a
                          href="https://www.linkedin.com/in/konrad-koprek-98b76241b/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#78dba9] underline"
                      >
                          LinkedIn
                      </a></span>
    ],

    pong: (args,context) => {
        const localMode = args[0]?.toLowerCase() === "l";
        
        context.startGame(
            <Pong localMode = {localMode}
                  onExit = {context.exitGame}/>
        )
        return null;

    },
    clear: (_args, context) => {
        context.clear();
        return null;
    },

     download: (_args, context) => {
        context.download();

        return [
            "Downloading Erfahrungsbericht.pdf...",
            "Download started."
        ];
    },
    stats: () =>{
        if (typeof window === "undefined") return [];

        const score = Number(localStorage.getItem("pongScore")??0);
        const highscore = Number(localStorage.getItem("pongHighscore")??0);

        const formatScore = (value:number) =>
            `${value >=0 ? "+":"-" }${String(Math.abs(value)).padStart(5,"0")}`;

        return [
            "┌──────── PONG ─ STATISTICS ────────┐",
            "|                                   |",
            `│  CURRENT SCORE:  ${formatScore(score)}           │`,
            `│  PERSONAL BEST:  ${formatScore(highscore)}           │`,
            "│                                   │",
            "└───────────────────────────────────┘",
        ];
    }

};
export function executeCommand(
    commandLine: string,
    context: TerminalContext
    ): React.ReactNode[] | null {
    const [commandName, ...args] = commandLine.trim().split(/\s+/);
    const command = commands[commandName.toLowerCase()];

    if (!command) {
        return [
            `Command not found: ${commandName}`,
            "Type help to see available commands."
        ];
    }

    return command(args, context);
}