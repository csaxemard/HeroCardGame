class prototypeMatchManager {
    private playerData;
    private opponentData;
    private state;
    private eventHistory = [];

    constructor(playerData, opponentData) {
        const composeStartingBoard = (deck, extraDeck) => ({
            deck: [...deck],
            extraDeck: [...extraDeck],
            hand: [],
            graveyard: [],
            extraGraveyard: [],
            banished: [],
            terrain: {
                hero: { card: undefined },
                swordL: { card: undefined },
                swordR: { card: undefined },
                shield: { card: undefined },
                archerL: { card: undefined },
                archerR: { card: undefined },
                field: { card: undefined }
            }
        });

        this.playerData = playerData;
        this.opponentData = opponentData;

        return {
            turn: 'player',
            phase: 'draw',
            turnNumber: 1,
            boardComposition: {
                player: composeStartingBoard(playerData.baseDeck, playerData.baseExtraDeck),
                opponent: composeStartingBoard(opponentData.baseDeck, opponentData.baseExtraDeck)
            }
        };

    }
}

export default prototypeMatchManager = {}