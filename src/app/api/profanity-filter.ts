function escapeRegex(word: string): string {
    return word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const badWords = [
    "shit",
    "fuck",
    "beispiel3",
];

export function censorProfanity(text: string): string {
    let censoredText = text;

    for (const word of badWords) {
        const regex = new RegExp(escapeRegex(word), "gi");
        censoredText = censoredText.replace(
            regex,
            "*".repeat(word.length)
        );
    }

    return censoredText;
}