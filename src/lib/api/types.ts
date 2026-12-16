export type PongHighscore = {
    player: string;
    score: number;
};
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