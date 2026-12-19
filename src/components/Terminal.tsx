"use client";
import { Minus, Maximize2,Minimize2, X, Terminal as TerminalIcon } from "lucide-react";
import { ReactNode,SubmitEvent, useState, useRef, useEffect}from "react";
import type { KeyboardEvent } from "react";
import type { TerminalEntry } from "@/lib/terminal/types";
import { executeCommand } from "@/lib/terminal/commands";

export default function Terminal() {
  const [activeGame, setActiveGame] = useState<ReactNode|null>(null);
    const [inputAnimation,setInputAnimation] = useState(false);
    const [commandHistory, setCommandHistory] = useState<string[]>([]);
    const [historyIndex,setHistoryIndex] = useState(-1); 
    const [input, setInput] = useState("");
    const [isMaximized, setIsMaximized] = useState(false);
    const [isMinimized,setIsMinimized] = useState(false);
    const [isClosing,setIsClosing] = useState(false);
    const [isClosed,setIsClosed] = useState(true);
    const [history, setHistory] = useState<TerminalEntry[]>([{id : -2,
                                                              command:"new site access",
                                                              output:[ "type 'help' to start..."]},
                                                            ]);
    
    const inputRef = useRef<HTMLInputElement>(null);
    const terminalBodyRef = useRef<HTMLDivElement>(null);

    function handleSubmit(event: SubmitEvent){
        event.preventDefault();

        const command = input.trim();
        if(!command) return;

        const normalized = command.toLowerCase();

        const downloadReport = () =>{
          const link = document.createElement("a");
                link.href = "/downloads/Erfahrungsbericht.pdf";
                link.download = "Erfahrungsbericht.pdf";
                link.click();
        };
         const output = executeCommand(normalized,{
              clear: () => {
                  setHistory([]);
                  setInput("");
              },
              download: downloadReport,
              startGame: (Game) => setActiveGame(Game),
              exitGame: () => setActiveGame(null),
        })

        setCommandHistory(prev => [...prev, command]);
        setHistoryIndex(-1);

        if(output!==null){
        setHistory((previous) => [
            ...previous,
            {
                id: Date.now(),
                command,
                output
            },
        ]);
      }

        setInput("");
        requestAnimationFrame(() => {
            inputRef.current?.focus();
        });
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>){
      
        const target = event.target as HTMLElement;

        if (
            target instanceof HTMLTextAreaElement ||
            target instanceof HTMLSelectElement
        ) {
            return;
        }

        if(event.key ==="ArrowUp"){
          event.preventDefault();

          if ( commandHistory.length === 0) return;

          const nextIndex = historyIndex === -1
                          ? commandHistory.length -1
                          :Math.max(0,historyIndex -1);

          setHistoryIndex(nextIndex);
          setInput(commandHistory[nextIndex]);
          triggerInputAnimation();
        }

        if(event.key ==="ArrowDown"){
          event.preventDefault();

          if (historyIndex=== -1)return;

          const nextIndex = historyIndex+1;
          if(nextIndex >= commandHistory.length) {
            setHistoryIndex(-1);
            setInput("");
          }else{
            setHistoryIndex(nextIndex);
            setInput(commandHistory[nextIndex]);
          }
          triggerInputAnimation();
        }
    }

    function triggerInputAnimation() {
    setInputAnimation(false);

    requestAnimationFrame(() => {
        setInputAnimation(true);
      });
    }
    function openTerminal(){
      setIsClosed(false);
      setIsMinimized(false);
    } 

    useEffect(() => {
      const terminal = terminalBodyRef.current;

      if (terminal) {
          terminal.scrollTo({
              top: terminal.scrollHeight,
              behavior: "smooth"
          });
      }
    }, [history]);
    return (
      
      <>
      {isClosed ? (
            <button
                onPointerUp={(event) => {
                    if (event.pointerType === "touch") {
                        openTerminal();
                    }
                }}
                onDoubleClick={() => {
                    openTerminal();
                }}
                aria-label="Open Terminal"
                className="group flex flex-col items-center gap-2 rounded-lg p-3 transition-colors hover:bg-[#263c2e]"
            >
                <img
                src={"/Konrad.jpeg"}
                alt="Gesicht"
                className="left-4 h-16 w-16 rounded-lg border border-[#355542] object-cover"
                />
                <span className="text-xs text-[#78dba9]">
                  mylifeshell
                </span>
            </button>
        ) : isMinimized ? (
            <button
                onClick={() => {
                  setIsMinimized(false);
                }}
                className="fixed bottom-4 left-4 z-50 rounded-lg border border-[#263c2e] bg-[#141c16] px-5 py-3 text-[#78dba9] shadow-xl hover:bg-[#1b2920]"
            >
                mylifeshell
            </button>
        ) : (
    <section onAnimationEnd={()=>{
                  if(isClosing) {
                    setIsMinimized(true);
                    setIsClosing(false);
                  }
                }}   
             onClick={(event)=>{ 
                  const target = event.target as HTMLElement;

                  if (
                      target instanceof HTMLTextAreaElement ||
                      target instanceof HTMLSelectElement ||
                      target instanceof HTMLButtonElement
                  ) {
                      return;
                  }
                  if (
                      target instanceof HTMLInputElement &&
                      target !== inputRef.current
                  ) {
                      return;
                  }
                  inputRef.current?.focus()
                }}
             className={`overflow-hidden border border-[#263c2e] bg-[#0d130f] shadow-2xl shadow-black/50 transition-all duration-300 ${
              isMaximized
                  ? "fixed inset-3 z-50 flex flex-col rounded-xl"
                  : "relative w-full max-w-4xl rounded-xl"
            } ${isClosing
              ?"terminal-minimize"
              :"terminal-open"
              }`}
                >

      {/* Terminal header */}
      <header className="flex items-center justify-between border-b border-[#263c2e] bg-[#141c16] px-4 py-3">
        

        <span className="text-xs text-[#82988a]">
          mylifeshell
        </span>

        <span className="text-xs text-[#82988a]">
          developer@portfolio: ~
        </span>

        <div className="flex items-center gap-3">
          <button 
                  aria-label="Minimize"
                 onClick={() => {setIsClosing(true);}}
                  className="text-[#82988a] hover:text-white">
            <Minus size={16} />
          </button>

          <button 
          aria-label={isMaximized?"Restore":"Maximize"} 
          onClick={()=>setIsMaximized(prev=>!prev)}
          className="text-[#82988a] hover:text-white"
          >
            {isMaximized ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>

          <button 
                  aria-label="Close" 
                  onClick={() =>{ setIsClosed(true);
                                  setActiveGame(null);
                                 setHistory([]);
                                 setCommandHistory([]);
                                 setHistoryIndex(-1);
                                 setInput("");}
                  }
                  className="text-[#82988a] hover:text-red-400"
                  >
            <X size={16} />
          </button>
        </div>

        
      </header>

      {/* Terminal body */}
      <div   ref={terminalBodyRef}
             className={`terminal-scrollbar min-h-0 overflow-y-auto p-5 text-sm sm:p-8 ${
                        isMaximized ? "flex-1" : "max-h-[400px]"
                       }`}
    >
      {activeGame ? (
    <div className={
        isMaximized
            ? "mx-auto w-[min(100%,calc((100dvh-300px)*16/9))]"
            : "mx-auto w-full max-w-[480px]"
    }>
        {activeGame}
    </div>
  ) : (
    <>
        <p className="mb-2 text-[#78dba9]">
          Welcome to Konrad Koprek's System.
        </p>

        <p className="mb-1 text-2xl font-bold text-white">
          Hello, World!
        </p>

        <p className="mb-6 text-[#82988a]">
          I'm a Mathematical-Technical Software Developer.
        </p>

        {/* Command history */}
        <div className="space-y-4">
          {history.map((entry) => (
            <div key={entry.id}
                 className="terminal-entry"
                 >
              <p className="text-[#78dba9]">
                developer@portfolio:~$ {entry.command}
              </p>

              <div className="mt-1 space-y-1">
                {entry.output.map((line, index) => (
                  <div
                    key={index}
                    className="whitespace-pre-wrap text-[#c5d5c9]"
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Command input */}
        <form
          onSubmit={handleSubmit}
          className="mt-5 flex items-center gap-2"
        >
          <label
            htmlFor="terminal-input"
            className="shrink-0 text-[#78dba9]"
          >
            developer@portfolio:~$
          </label>

          <input
            ref={inputRef}
            id="terminal-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            autoComplete="off"
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoFocus
            className= {`min-w-0 flex-1 bg-transparent text-white outline-none caret-[#78dba9] ${inputAnimation ? "input-history-animation" : ""}`}
          />
        </form>
        </>)}
      </div>
    </section>
        )}
        </>
  );
}