import type { ReactNode } from "react";
import Pong from "@/components/games/Pong";
import Breakout from "@/components/games/Breakout";
import Guestbook from "@/components/displays/guestbook";
import HighscoreBoard from "@/components/displays/highscoreBoard";
import HireMe from "@/components/displays/HireMe";
import type {Difficulty, TerminalCommand, TerminalContext} from "./types";

const commands: Record<string,TerminalCommand> = {

    help: () => [
        "",
        "AVAILABLE COMMANDS",
        "========================================",
        "\n",
        "GENERAL",
        "----------------------------------------",
        " help       - Show this command list",
        " about      - About me",
        " whoami     - Identify current user",
        " skills     - Display technical skills",
        " contact    - Contact information",
        " guestbook  - View and sign the guestbook",
        "\n",
        "PROJECTS",
        "----------------------------------------",
        " projects             - List all projects",
        " projects <project-name> - project details",

        "\n",
        "GAMES",
        "----------------------------------------",
        " pong              - Play against CPU",
        " pong <difficulty> - Available: easy, normal, hard",
        " pong l            - Local 2-player mode",
        " breakout          - Play Breakout",
        "\n",
        "SYSTEM",
        "----------------------------------------",
        " clear      - Clear terminal",
        " download   - Download Erfahrungsbericht.pdf",
        "",
    ],

    whoami: () =>[
        "visitor@portfolio",
        "Mathematical-Technical Software-Developer",
    ],

    about: () => [
         "",
        "USER PROFILE",
        "========================================",
        "",
        "Name:       Konrad Jonathan Koprek",
        "Location:   Germany",
        "Occupation: Software Developer",
        "\n",
        "EDUCATION",
        "----------------------------------------",
        "Mathematical-Technical Software Developer",
        "Graduated: June 2026",
        "\n",
        "CERTIFICATIONS",
        "----------------------------------------",
        "SAP Certified - Back-End Developer - ABAP Cloud",
        "\n",
        "INTERESTS",
        "----------------------------------------",
        "Backend Development",
        "Software Architecture",
        "Full-Stack Development",
        "Game Development",
        "\n",
        "For technical skills, use 'skills'.",
        "For projects, use 'projects'.",
        "",
    ],

    skills: () => [
        "Languages: Java, C#, TypeScript, JavaScript",
        "Backend:   .NET, ASP.NET, SAP ABAP",
        "Frontend:  React, Next.js, HTML, CSS",
        "Database:  SQL",
        "Other:     Git, OOP, REST APIs"
    ],

    projects: (args) => {
        if(args.length>0){
            const project =args[0].toLowerCase();
        
        switch (project) {
            case "pong":
                return [
                    "",
                    "PONG",
                    "==================",
                    "",
                    "A real-time 2D implementation of the classic arcade game.",
                    "\n",
                    "TECHNOLOGIES:",
                    "- TypeScript",
                    "- React",
                    "- HTML Canvas",
                    "\n",
                    "FEATURES:",
                    "- CPU opponent with 3 difficulty levels",
                    "- Predictive AI on Hard difficulty",
                    "- Local multiplayer",
                    "- Persistent score system",
                    "",
                ];
            case "skilltree":
                return [
                    "",
                    "SKILL TREE",
                    "==================",
                    "",
                    "A procedural skill tree system developed in Unity.",
                    "Part of a 2D golf game project.",
                    "",
                    "TECHNOLOGIES:",
                    "- C#",
                    "- Unity 6",
                    "",
                    "FEATURES:",
                    "- Procedural node generation",
                    "- Node unlocking system",
                    "- Skill point management",
                    "- Visual connections between nodes",
                    "",
                    "ARCHITECTURE:",
                    "- SkillTreeManager",
                    "- SkillTreeDefinition",
                    "- SkillNodeView",
                    "",
                    "GITHUB:",
                    "Unity-Multiplayer-Spiele-Entwickler / LetsMakeAGame",
                    "",
                ];
            case "portfolio":
                return [
                    "",
                    "DEVELOPER PORTFOLIO",
                    "==================",
                    "",
                    "A terminal-inspired personal portfolio website.",
                    "Built to showcase my development skills and projects.",
                    "",
                    "TECHNOLOGIES:",
                    "- Next.js",
                    "- React",
                    "- TypeScript",
                    "- Tailwind CSS",
                    "",
                    "FEATURES:",
                    "- Interactive terminal interface",
                    "- Custom command system",
                    "- Integrated Pong game",
                    "- Local highscore persistence",
                    "- Project documentation download",
                    "",
                    "GITHUB:",
                    "SkullL1st3n3r / developer-portfolio",
                    "",
                ];
            default:
                return [
                    `Unknown project: ${project}`,
                    "Use 'projects' to see available projects."
                ];
            }
        }

        return [
       "",
        "AVAILABLE PROJECTS",
        "==================",
        "",
        <a 
        href="https://github.com/SkullL1st3n3r/developer-portfolio/tree/main/src/components/games"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#78dba9] underline">[1] PONG - 'pong'</a>,
        "     Interactive Canvas Game",
        "     TypeScript / React",
        "",
        <a 
        href="https://github.com/Unity-Multiplayer-Spiele-Entwickler/LetsMakeAGame/tree/SkillTreeBranch"
        target="_blank"
        rel="noopener noreferrer"
        className="text-[#78dba9] underline">[2] SKILL TREE - 'skilltree'</a>,
        "     Procedural Skill Tree System",
        "     Unity / C#",
        "",
        <a 
        href="https://github.com/SkullL1st3n3r/developer-portfolio" 
        target="_blank"
        rel="noopener noreferrer"
        className ="text-[#78dba9] underline">[3] DEVELOPER PORTFOLIO -'portfolio'</a>,
        "     Terminal-inspired Web Application",
        "     Next.js / TypeScript",
        "",
        "DOCUMENTATION",
        "==============",
        "",
        "[PDF] Erfahrungsbericht",
        "      Ausbildung projects and experience",
        "",
        "Use 'download' to retrieve the PDF.",
        "",
    ]},
   contact: () => [
                "",
                "CONTACT INFORMATION",
                "========================================",
                "",
                "E-MAIL",
                "----------------------------------------",
                <a
                    href="mailto:koprek130@gmail.com"
                    className="text-[#78dba9] underline"
                >
                    koprek130@gmail.com
                </a>,
                "\n",
                "GITHUB",
                "----------------------------------------",
                <a
                    href="https://github.com/SkullL1st3n3r"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#78dba9] underline"
                >
                    github.com/SkullL1st3n3r
                </a>,
                "\n",
                "LINKEDIN",
                "----------------------------------------",
                <a
                    href="https://www.linkedin.com/in/konrad-koprek-98b76241b/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#78dba9] underline"
                >
                    linkedin.com/in/konrad-koprek-98b76241b
                </a>,
                "\n",
                "XING",
                "----------------------------------------",
                <a
                    href="https://www.xing.com/profile/Konrad_Koprek/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#78dba9] underline"
                >
                    xing.com/profile/Konrad_Koprek
                </a>,
                "\n",
                "Feel free to get in touch!",
                "",
            ],

    pong: (args,context) => {
        const mode = args[0]?.toLowerCase();
        
        if (args.length > 1 ) {

            return [
                "Invalid arguments.",
                "Usage:",
                " pong [easy|normal|hard OR pong l",
                " pong l"
            ];
        }

        const localMode = mode === "l";

        const difficulties: Difficulty[] = ["easy", "normal", "hard"];

        if (mode !== "l"&&mode!==undefined && !difficulties.includes(mode as Difficulty)) {
            return [
                `Unknown difficulty: ${mode}`,
                "Available difficulties: easy, normal, hard"
            ];
        }

        const difficulty: Difficulty = localMode
        ? "normal"
        : (mode as Difficulty | undefined) ?? "normal";

        context.startGame(
            <Pong localMode = {localMode}
                  difficulty={difficulty}
                  onExit = {context.exitGame}/>
        )
        return null;

    },
    breakout: (args, context) => {
        context.startGame(
            <Breakout onExit={context.exitGame}></Breakout>
        );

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
    stats: () =>[
       <HighscoreBoard/>
    ],
    guestbook: (args) => {
        if (args.length !== 1) {
            return [
                "Invalid arguments.",
                "Usage: guestbook <view|sign>"
            ];
        }

        switch (args[0].toLowerCase()) {
            case "view":
                return [<Guestbook mode="view" />];

            case "sign":
                return [<Guestbook mode="sign" />];

            default:
                return [
                    `guestbook: command not recognized: ${args[0]}`,
                    "Usage: guestbook <view|sign>"
                ];
        }
    },
    sudo: (args) => {
        if(args.length !==1 || args[0]!== "hire-me"){
            return [
                "sudo: command not recognized",
                "Usage: sudo [command] "
            ];
        }else {
            return [
                <HireMe />
            ]
        }
        
    }

};
export function executeCommand(
    commandLine: string,
    context: TerminalContext
    ): React.ReactNode[] | null {
    const [commandName, ...args] = commandLine.trim().split(/\s+/);
    console.log("Command input:", JSON.stringify(commandLine));
    console.log("Command name:", JSON.stringify(commandName));
    console.log("Available:", Object.keys(commands));
    const command = commands[commandName.toLowerCase()];

    if (!command) {
        return [
            `Command not found: ${commandName}`,
            "Type help to see available commands."
        ];
    }

    const result: unknown = command(args, context);

    if (result === null) return null;

    return Array.isArray(result)
    ? result as ReactNode[]
    : [result as ReactNode];
}