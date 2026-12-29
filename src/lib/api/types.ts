//Guestbook
export type GuestbookEntry = {
    id:number;
    name:string;
    message:string;
    favorite_game: string |null;
    created_at: string;
}
export type NewGuestbookEntry = {
    name: string;
    message: string;
    favorite_game: string | null;
};
//Pong
export type Difficulty = "easy" | "normal" | "hard";

export type PongHighscore = {
    player: string;
    difficulty: Difficulty;
    score: number;
};

export type PongSession = {
    id: string;
    player: string;
    difficulty: Difficulty;
    createdAt: number;
    submissions: number;
};
//Breakout
export type BreakoutHighscore = {
    player: string;
    score: number;
};

export type BreakoutSession = {
    id: string;
    player: string;
    createdAt: number;
    submissions: number;
};