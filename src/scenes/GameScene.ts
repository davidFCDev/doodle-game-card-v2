/**
 * Doodle Cards Game - Main Game Scene
 * A Triple Triad-style card game with special rules
 */

import type { FarcadeSDK } from "@farcade/game-sdk";
import GameSettings from "../config/GameSettings";
import { cardDatabase } from "../utils/CardDatabase";
import type {
  FlippingCard,
  GameCard,
  GameState,
  Message,
  RuleType,
} from "../utils/GameTypes";
import {
  calculateAIMove,
  calculateCaptures,
  generateHand,
  getLevelRules,
  getTierDistribution,
} from "../utils/GameUtils";

declare global {
  interface Window {
    FarcadeSDK: FarcadeSDK;
  }
}

export class GameScene extends Phaser.Scene {
  // Game state
  private gameState: GameState = "tutorial";
  private level: number = 1;
  private totalScore: number = 0;
  private playerScore: number = 5;
  private aiScore: number = 5;
  private gameTime: number = 0;
  private currentPlayer: "player" | "ai" = "player";
  private activeRules: RuleType[] = [];
  private opponentName: string = "";

  // Cards
  private board: (GameCard | null)[] = Array(9).fill(null);
  private playerHand: GameCard[] = [];
  private aiHand: GameCard[] = [];
  private initialAiHand: GameCard[] = [];
  private playerCardBank: GameCard[] = [];

  // Drag state
  private draggingCard: number | null = null;
  private dragSprite: Phaser.GameObjects.Container | null = null;
  private highlightedCell: number = -1;

  // Visual elements
  private boardContainer!: Phaser.GameObjects.Container;
  private playerHandContainer!: Phaser.GameObjects.Container;
  private aiHandContainer!: Phaser.GameObjects.Container;
  private uiContainer!: Phaser.GameObjects.Container;
  private boardSprites: (Phaser.GameObjects.Container | null)[] =
    Array(9).fill(null);
  private playerHandSprites: Phaser.GameObjects.Container[] = [];
  private aiHandSprites: Phaser.GameObjects.Container[] = [];

  // Flipping animations
  private flippingCards: FlippingCard[] = [];

  // Messages
  private startMessage: Message = { text: "", opacity: 0, time: 0 };
  private ruleMessage: Message = { text: "", opacity: 0, time: 0 };

  // Timer
  private timerEvent?: Phaser.Time.TimerEvent;

  // Audio
  private flipSound?: HTMLAudioElement;
  private backgroundMusic?: HTMLAudioElement;
  private availableTracks: string[] = [];

  // UI elements
  private scoreText?: Phaser.GameObjects.Text;
  private timerText?: Phaser.GameObjects.Text;
  private playerScoreText?: Phaser.GameObjects.Text;
  private aiScoreText?: Phaser.GameObjects.Text;
  private messageText?: Phaser.GameObjects.Text;
  private ruleMessageText?: Phaser.GameObjects.Text;

  // Overlay containers
  private tutorialContainer?: Phaser.GameObjects.Container;
  private levelScreenContainer?: Phaser.GameObjects.Container;
  private cardSelectionContainer?: Phaser.GameObjects.Container;
  private cardStealContainer?: Phaser.GameObjects.Container;
  private gameOverContainer?: Phaser.GameObjects.Container;

  // Card images cache
  private cardTextures: Map<number, Phaser.Textures.Texture> = new Map();
  private imagesLoaded: boolean = false;

  constructor() {
    super({ key: "GameScene" });
  }

  preload(): void {
    // Load images dynamically
    this.load.image("board", GameSettings.images.board);
    this.load.image("cardBack", GameSettings.images.cardBack);
    this.load.image("logo", GameSettings.images.logo);

    // Load all card images
    cardDatabase.forEach((card, index) => {
      this.load.image(`card_${card.id}`, card.image);
    });
  }

  create(): void {
    this.imagesLoaded = true;
    this.setupAudio();
    this.setupSDK();
    this.createUI();
    this.showTutorial();
  }

  private setupAudio(): void {
    // Setup flip sound
    this.flipSound = new Audio(GameSettings.audio.flipSound);
    this.flipSound.volume = 0.5;

    // Setup background music
    this.backgroundMusic = new Audio();
    this.backgroundMusic.loop = false;
    this.backgroundMusic.volume = 0.2;
    this.availableTracks = [...GameSettings.audio.musicTracks];

    this.backgroundMusic.addEventListener("ended", () => this.playNextTrack());
  }

  private playNextTrack(): void {
    if (this.availableTracks.length === 0) {
      this.availableTracks = [...GameSettings.audio.musicTracks];
    }
    const randomIndex = Math.floor(Math.random() * this.availableTracks.length);
    const nextTrack = this.availableTracks[randomIndex];
    if (this.backgroundMusic) {
      this.backgroundMusic.src = nextTrack;
      this.backgroundMusic
        .play()
        .catch((e) => console.error("Music play error:", e));
    }
    this.availableTracks.splice(randomIndex, 1);
  }

  private setupSDK(): void {
    try {
      window.FarcadeSDK.on("toggle_mute", (data: { isMuted: boolean }) => {
        if (this.backgroundMusic) this.backgroundMusic.muted = data.isMuted;
        if (this.flipSound) this.flipSound.muted = data.isMuted;
      });

      window.FarcadeSDK.on("play_again", () => {
        this.resetGame();
      });
    } catch (e) {
      console.warn("SDK setup failed:", e);
    }
  }

  private createUI(): void {
    const { width, height } = this.scale;

    // Main containers
    this.uiContainer = this.add.container(0, 0);
    this.boardContainer = this.add.container(0, 0);
    this.playerHandContainer = this.add.container(0, 0);
    this.aiHandContainer = this.add.container(0, 0);

    // Score and timer at top
    this.scoreText = this.add
      .text(width / 2 - 50, 25, "Score: 0", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "20px",
        color: GameSettings.colors.textDark,
      })
      .setOrigin(0.5);

    this.timerText = this.add
      .text(width / 2 + 50, 25, "0:00", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "20px",
        color: GameSettings.colors.textDark,
      })
      .setOrigin(0.5);

    // Player/AI score indicators on sides
    this.aiScoreText = this.add
      .text(35, height / 2, "AI\n5", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "24px",
        color: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    this.playerScoreText = this.add
      .text(width - 35, height / 2, "YOU\n5", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "24px",
        color: "#000000",
        align: "center",
      })
      .setOrigin(0.5);

    // Message texts (hidden by default)
    this.messageText = this.add
      .text(width / 2, height / 2, "", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "30px",
        color: GameSettings.colors.textDark,
        backgroundColor: GameSettings.colors.playerCardHex,
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.ruleMessageText = this.add
      .text(width / 2, height / 2 - 50, "", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "36px",
        color: GameSettings.colors.textDark,
        backgroundColor: "#FFF59D",
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setVisible(false);

    this.uiContainer.add([
      this.scoreText,
      this.timerText,
      this.aiScoreText!,
      this.playerScoreText!,
    ]);
  }

  private showTutorial(): void {
    this.gameState = "tutorial";
    const { width, height } = this.scale;

    // Create tutorial overlay
    this.tutorialContainer = this.add.container(0, 0);

    // Background
    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xfff59d,
      0.95
    );

    // Logo
    const logo = this.add.image(width / 2, 120, "logo").setScale(0.5);

    // Instructions
    const instructions = [
      "Each card has four values that mean the value of each side.",
      "Flip rival cards by placing one with a higher value next to it.",
      "The one with the most cards at the end of the game wins.",
    ];

    const instructionTexts = instructions.map((text, i) => {
      return this.add
        .text(width / 2, 220 + i * 40, text, {
          fontFamily: "Bubblegum Sans, Arial",
          fontSize: "18px",
          color: "#1a1a1a",
          align: "center",
          wordWrap: { width: width - 100 },
        })
        .setOrigin(0.5);
    });

    // Start button
    const startButton = this.createButton(
      width / 2,
      400,
      "Start",
      0xff9999,
      () => {
        this.tutorialContainer?.destroy();
        this.startGame();
      }
    );

    // Rules button
    const rulesButton = this.createButton(
      width / 2,
      470,
      "Rules",
      0x7ac7e8,
      () => {
        this.showRulesModal();
      }
    );

    this.tutorialContainer.add([
      bg,
      logo,
      ...instructionTexts,
      startButton,
      rulesButton,
    ]);
  }

  private showRulesModal(): void {
    const { width, height } = this.scale;
    const modal = this.add.container(0, 0);

    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xffb3b3,
      1
    );

    const content = this.add
      .rectangle(width / 2, height / 2, width - 40, height - 100, 0xfff59d, 1)
      .setStrokeStyle(3, 0x333333);

    const title = this.add
      .text(width / 2, 80, "Game Rules", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "28px",
        color: "#ff9999",
        stroke: "#000000",
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    const rulesText = [
      "Open: The cards to be used are visible from the beginning.",
      "",
      "Equal: If a card is placed with two or more edges whose values equal those of adjacent cards, the opponent's adjacent cards will be turned over.",
      "",
      "Sum: If a card is placed with two or more edges whose sums with adjacent cards' values are equal, the opponent's adjacent cards will be turned over.",
      "",
      "Chain: If Sum or Equal flips two or more cards, those cards can flip adjacent opponent cards if their values are higher.",
    ];

    const rulesDisplay = this.add
      .text(width / 2, height / 2, rulesText.join("\n"), {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "16px",
        color: "#333333",
        align: "left",
        wordWrap: { width: width - 80 },
      })
      .setOrigin(0.5);

    const closeButton = this.createButton(
      width / 2,
      height - 80,
      "Close",
      0xff9999,
      () => {
        modal.destroy();
      }
    );

    modal.add([bg, content, title, rulesDisplay, closeButton]);
    modal.setDepth(100);
  }

  private createButton(
    x: number,
    y: number,
    text: string,
    color: number,
    callback: () => void
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    const bg = this.add
      .rectangle(0, 0, 200, 50, color)
      .setStrokeStyle(3, 0x333333)
      .setInteractive({ useHandCursor: true });

    const label = this.add
      .text(0, 0, text, {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "22px",
        color: GameSettings.colors.textDark,
      })
      .setOrigin(0.5);

    bg.on("pointerover", () => bg.setScale(1.05));
    bg.on("pointerout", () => bg.setScale(1));
    bg.on("pointerdown", callback);

    container.add([bg, label]);
    return container;
  }

  private startGame(): void {
    this.gameState = "playing";
    this.availableTracks = [...GameSettings.audio.musicTracks];
    this.playNextTrack();
    this.initGame();
  }

  private resetGame(): void {
    this.level = 1;
    this.playerCardBank = [];
    this.playerHand = [];
    this.aiHand = [];
    this.initialAiHand = [];
    this.totalScore = 0;
    this.playerScore = 5;
    this.aiScore = 5;
    this.opponentName = "";
    this.activeRules = [];
    this.availableTracks = [...GameSettings.audio.musicTracks];
    this.playNextTrack();
    this.initGame();
  }

  private initGame(): void {
    this.playerScore = 5;
    this.aiScore = 5;
    this.board = Array(9).fill(null);
    this.playerHand = [];
    this.aiHand = [];
    this.initialAiHand = [];
    this.flippingCards = [];
    this.gameTime = 0;
    this.draggingCard = null;
    this.highlightedCell = -1;
    this.startMessage = { text: "", opacity: 0, time: 0 };
    this.ruleMessage = { text: "", opacity: 0, time: 0 };

    this.opponentName =
      GameSettings.opponentNames[
        (this.level - 1) % GameSettings.opponentNames.length
      ];
    this.activeRules = getLevelRules(this.level);

    // Initialize player card bank if empty
    if (this.playerCardBank.length === 0) {
      const initialCards = cardDatabase.filter((card) =>
        ["B", "C"].includes(card.tier)
      );
      let tempCards = [...initialCards];
      for (let i = 0; i < 5 && tempCards.length > 0; i++) {
        const index = Math.floor(Math.random() * tempCards.length);
        const card: GameCard = {
          ...tempCards[index],
          owner: "player",
          imageIndex: cardDatabase.findIndex(
            (c) => c.id === tempCards[index].id
          ),
        };
        this.playerCardBank.push(card);
        tempCards.splice(index, 1);
      }
    }

    // Generate AI hand
    const distributions = getTierDistribution(this.level);
    this.initialAiHand = generateHand(distributions.ai, "ai", cardDatabase);
    this.aiHand = [...this.initialAiHand];

    // For level 1, auto-generate player hand
    if (this.level === 1) {
      const lowTierCards = this.playerCardBank.filter((card) =>
        ["B", "C"].includes(card.tier)
      );
      this.playerHand = generateHand({ C: 3, B: 2 }, "player", lowTierCards);
    }

    // Stop any existing timer
    if (this.timerEvent) {
      this.timerEvent.destroy();
    }

    // Start timer
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.gameTime++;
        this.updateTimerDisplay();
      },
      loop: true,
    });

    // Show level screen
    this.showLevelScreen();
  }

  private showLevelScreen(): void {
    this.gameState = "levelScreen";
    const { width, height } = this.scale;

    this.levelScreenContainer = this.add.container(0, 0);

    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xfff59d,
      0.9
    );

    const levelText = this.add
      .text(width / 2, height / 2 - 60, `Level ${this.level}`, {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "48px",
        color: "#ff9999",
        stroke: "#000000",
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    const opponentText = this.add
      .text(width / 2, height / 2, this.opponentName, {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "36px",
        color: GameSettings.colors.textDark,
      })
      .setOrigin(0.5);

    const rulesLabel = this.add
      .text(width / 2, height / 2 + 60, "Rules:", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "24px",
        color: GameSettings.colors.textDark,
      })
      .setOrigin(0.5);

    const rulesText = this.add
      .text(width / 2, height / 2 + 90, this.activeRules.join(", ") || "None", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "24px",
        color: "#ff9999",
      })
      .setOrigin(0.5);

    this.levelScreenContainer.add([
      bg,
      levelText,
      opponentText,
      rulesLabel,
      rulesText,
    ]);

    // After 3 seconds, proceed
    this.time.delayedCall(3000, () => {
      this.levelScreenContainer?.destroy();
      if (this.level > 1) {
        this.showCardSelectionScreen();
      } else {
        this.startRound();
      }
    });
  }

  private showCardSelectionScreen(): void {
    this.gameState = "cardSelection";
    const { width, height } = this.scale;

    this.cardSelectionContainer = this.add.container(0, 0);

    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xfff59d,
      0.95
    );

    const title = this.add
      .text(width / 2, 60, "Select Your Hand", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "36px",
        color: "#ff9999",
        stroke: "#000000",
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(width / 2, 100, "Choose 5 cards from your collection", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "18px",
        color: "#1a1a1a",
      })
      .setOrigin(0.5);

    this.cardSelectionContainer.add([bg, title, subtitle]);

    const selectedIndices: number[] = [];
    const cardSprites: Phaser.GameObjects.Container[] = [];

    // Display cards in grid
    const cardsPerRow = 4;
    const cardW = 80;
    const cardH = 112;
    const startX = (width - cardsPerRow * (cardW + 10)) / 2 + cardW / 2;
    const startY = 160;

    this.playerCardBank.forEach((card, index) => {
      const row = Math.floor(index / cardsPerRow);
      const col = index % cardsPerRow;
      const x = startX + col * (cardW + 10);
      const y = startY + row * (cardH + 10);

      const cardContainer = this.createCardSprite(
        card,
        x,
        y,
        cardW,
        cardH,
        false
      );
      cardContainer.setInteractive(
        new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH),
        Phaser.Geom.Rectangle.Contains
      );

      // Selection border
      const border = this.add
        .rectangle(0, 0, cardW + 6, cardH + 6)
        .setStrokeStyle(3, 0xff9999)
        .setVisible(false);
      cardContainer.add(border);
      cardContainer.sendToBack(border);

      cardContainer.on("pointerdown", () => {
        const idx = selectedIndices.indexOf(index);
        if (idx >= 0) {
          selectedIndices.splice(idx, 1);
          border.setVisible(false);
        } else if (selectedIndices.length < 5) {
          selectedIndices.push(index);
          border.setVisible(true);
        }
        confirmButton.setAlpha(selectedIndices.length === 5 ? 1 : 0.5);
      });

      cardSprites.push(cardContainer);
      this.cardSelectionContainer!.add(cardContainer);
    });

    // Confirm button
    const confirmButton = this.createButton(
      width / 2,
      height - 60,
      "Confirm",
      0xff9999,
      () => {
        if (selectedIndices.length === 5) {
          this.playerHand = selectedIndices.map((idx) => ({
            ...this.playerCardBank[idx],
            owner: "player" as const,
            imageIndex: this.playerCardBank[idx].imageIndex,
          }));
          this.cardSelectionContainer?.destroy();

          // Regenerate AI hand for this level
          const distributions = getTierDistribution(this.level);
          this.initialAiHand = generateHand(
            distributions.ai,
            "ai",
            cardDatabase
          );
          this.aiHand = [...this.initialAiHand];

          this.startRound();
        }
      }
    );
    confirmButton.setAlpha(0.5);
    this.cardSelectionContainer.add(confirmButton);
  }

  private showCardStealScreen(): void {
    this.gameState = "cardSteal";
    const { width, height } = this.scale;

    this.cardStealContainer = this.add.container(0, 0);

    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xfff59d,
      0.95
    );

    const title = this.add
      .text(width / 2, 60, "Steal a Card", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "36px",
        color: "#ff9999",
        stroke: "#000000",
        strokeThickness: 2,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(width / 2, 100, "Select one card from your opponent's hand", {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "18px",
        color: "#1a1a1a",
      })
      .setOrigin(0.5);

    this.cardStealContainer.add([bg, title, subtitle]);

    // Display AI's initial hand
    const cardW = 90;
    const cardH = 126;
    const totalWidth = this.initialAiHand.length * (cardW + 10) - 10;
    const startX = (width - totalWidth) / 2 + cardW / 2;

    this.initialAiHand.forEach((card, index) => {
      const x = startX + index * (cardW + 10);
      const y = height / 2;

      const cardContainer = this.createCardSprite(
        card,
        x,
        y,
        cardW,
        cardH,
        false
      );
      cardContainer.setInteractive(
        new Phaser.Geom.Rectangle(-cardW / 2, -cardH / 2, cardW, cardH),
        Phaser.Geom.Rectangle.Contains
      );

      cardContainer.on("pointerdown", () => {
        // Add card to player's bank
        this.playerCardBank.push({
          ...card,
          owner: "player",
          imageIndex: card.imageIndex,
        });

        this.cardStealContainer?.destroy();
        this.level++;
        this.initGame();
      });

      cardContainer.on("pointerover", () => cardContainer.setScale(1.1));
      cardContainer.on("pointerout", () => cardContainer.setScale(1));

      this.cardStealContainer!.add(cardContainer);
    });
  }

  private startRound(): void {
    this.gameState = "playing";
    this.currentPlayer = Math.random() < 0.5 ? "player" : "ai";

    // Create board
    this.createBoard();
    this.createHands();
    this.updateUI();

    // Show start message
    this.showStartMessage(
      this.currentPlayer === "player" ? "Player Starts!" : "AI Starts!"
    );

    if (this.currentPlayer === "ai") {
      this.time.delayedCall(1000, () => this.aiMove());
    }

    // SDK ready
    try {
      window.FarcadeSDK.singlePlayer.actions.ready();
    } catch (e) {
      console.warn("SDK ready failed:", e);
    }
  }

  private createBoard(): void {
    const { width, height } = this.scale;
    const boardW = GameSettings.board.width;
    const boardH = GameSettings.board.height;
    const boardX = (width - boardW) / 2;
    const aiHandY = GameSettings.positions.aiHandY;
    const boardY =
      aiHandY + GameSettings.card.handHeight + GameSettings.board.topMargin;

    // Clear existing
    this.boardContainer.removeAll(true);
    this.boardSprites = Array(9).fill(null);

    // Board background
    const boardBg = this.add
      .image(boardX + boardW / 2, boardY + boardH / 2, "board")
      .setDisplaySize(boardW, boardH);
    this.boardContainer.add(boardBg);

    // Create cell hitboxes
    const cellW = boardW / 3;
    const cellH = boardH / 3;

    for (let i = 0; i < 9; i++) {
      const row = Math.floor(i / 3);
      const col = i % 3;
      const x = boardX + col * cellW + cellW / 2;
      const y = boardY + row * cellH + cellH / 2;

      const cell = this.add
        .rectangle(x, y, cellW - 4, cellH - 4, 0xffffff, 0)
        .setInteractive({ dropZone: true })
        .setData("cellIndex", i);

      this.boardContainer.add(cell);
    }
  }

  private createHands(): void {
    const { width, height } = this.scale;
    const handCardW = GameSettings.card.handWidth;
    const handCardH = GameSettings.card.handHeight;

    // Clear existing
    this.playerHandContainer.removeAll(true);
    this.aiHandContainer.removeAll(true);
    this.playerHandSprites = [];
    this.aiHandSprites = [];

    // Calculate positions
    const boardW = GameSettings.board.width;
    const boardH = GameSettings.board.height;
    const aiHandY = GameSettings.positions.aiHandY;
    const boardY = aiHandY + handCardH + GameSettings.board.topMargin;
    const playerHandY = boardY + boardH + 20;

    // Player hand
    const playerTotalWidth = this.playerHand.length * handCardW;
    const playerStartX = (width - playerTotalWidth) / 2 + handCardW / 2;

    this.playerHand.forEach((card, index) => {
      const x = playerStartX + index * handCardW;
      const y = playerHandY + handCardH / 2;

      const cardContainer = this.createCardSprite(
        card,
        x,
        y,
        handCardW,
        handCardH,
        false
      );
      cardContainer.setData("handIndex", index);

      // Make draggable
      cardContainer.setInteractive(
        new Phaser.Geom.Rectangle(
          -handCardW / 2,
          -handCardH / 2,
          handCardW,
          handCardH
        ),
        Phaser.Geom.Rectangle.Contains
      );
      this.input.setDraggable(cardContainer);

      this.playerHandSprites.push(cardContainer);
      this.playerHandContainer.add(cardContainer);
    });

    // AI hand
    const aiTotalWidth = this.aiHand.length * handCardW;
    const aiStartX = (width - aiTotalWidth) / 2 + handCardW / 2;

    this.aiHand.forEach((card, index) => {
      const x = aiStartX + index * handCardW;
      const y = aiHandY + handCardH / 2;

      const showBack = !this.activeRules.includes("Open");
      const cardContainer = this.createCardSprite(
        card,
        x,
        y,
        handCardW,
        handCardH,
        showBack
      );

      this.aiHandSprites.push(cardContainer);
      this.aiHandContainer.add(cardContainer);
    });

    // Setup drag events
    this.setupDragEvents();
  }

  private createCardSprite(
    card: GameCard,
    x: number,
    y: number,
    width: number,
    height: number,
    showBack: boolean = false
  ): Phaser.GameObjects.Container {
    const container = this.add.container(x, y);

    // Card background color
    const bgColor =
      card.owner === "player"
        ? GameSettings.colors.playerCard
        : GameSettings.colors.aiCard;
    const bg = this.add
      .rectangle(0, 0, width, height, showBack ? 0xcccccc : bgColor)
      .setStrokeStyle(2, 0x333333);

    container.add(bg);

    if (showBack) {
      // Show card back
      const backImg = this.add
        .image(0, 0, "cardBack")
        .setDisplaySize(width, height);
      container.add(backImg);
    } else {
      // Show card front
      const cardImg = this.add
        .image(0, 0, `card_${card.id}`)
        .setDisplaySize(width, height);
      container.add(cardImg);

      // Add value texts
      const fontSize = Math.floor(width / 5);
      const offset = width / 5;
      const spacing = width / 12;

      const textStyle: Phaser.Types.GameObjects.Text.TextStyle = {
        fontFamily: "Arial",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 2,
      };

      const formatValue = (v: number) => (v === 10 ? "A" : v.toString());

      // Top value
      container.add(
        this.add
          .text(
            -offset,
            -offset - spacing,
            formatValue(card.values[0]),
            textStyle
          )
          .setOrigin(0.5)
      );
      // Right value
      container.add(
        this.add
          .text(
            -offset + spacing,
            -offset,
            formatValue(card.values[1]),
            textStyle
          )
          .setOrigin(0.5)
      );
      // Bottom value
      container.add(
        this.add
          .text(
            -offset,
            -offset + spacing,
            formatValue(card.values[2]),
            textStyle
          )
          .setOrigin(0.5)
      );
      // Left value
      container.add(
        this.add
          .text(
            -offset - spacing,
            -offset,
            formatValue(card.values[3]),
            textStyle
          )
          .setOrigin(0.5)
      );
    }

    container.setData("card", card);
    container.setData("showBack", showBack);

    return container;
  }

  private setupDragEvents(): void {
    this.input.on(
      "dragstart",
      (
        pointer: Phaser.Input.Pointer,
        gameObject: Phaser.GameObjects.Container
      ) => {
        if (this.gameState !== "playing" || this.currentPlayer !== "player")
          return;

        const handIndex = gameObject.getData("handIndex");
        if (handIndex === undefined) return;

        this.draggingCard = handIndex;
        gameObject.setDepth(100);
        gameObject.setScale(1.1);
      }
    );

    this.input.on(
      "drag",
      (
        pointer: Phaser.Input.Pointer,
        gameObject: Phaser.GameObjects.Container,
        dragX: number,
        dragY: number
      ) => {
        if (this.draggingCard === null) return;

        gameObject.x = dragX;
        gameObject.y = dragY;

        // Check for highlighted cell
        this.updateHighlightedCell(dragX, dragY);
      }
    );

    this.input.on(
      "dragend",
      (
        pointer: Phaser.Input.Pointer,
        gameObject: Phaser.GameObjects.Container
      ) => {
        if (this.draggingCard === null) return;

        const cellIndex = this.getCellAtPosition(pointer.x, pointer.y);

        if (cellIndex >= 0 && !this.board[cellIndex]) {
          // Place card
          this.placeCard(this.draggingCard, cellIndex);
        } else {
          // Return to hand position
          this.resetHandPositions();
        }

        gameObject.setDepth(0);
        gameObject.setScale(1);
        this.draggingCard = null;
        this.highlightedCell = -1;
      }
    );
  }

  private updateHighlightedCell(x: number, y: number): void {
    const cellIndex = this.getCellAtPosition(x, y);
    if (cellIndex >= 0 && !this.board[cellIndex]) {
      this.highlightedCell = cellIndex;
    } else {
      this.highlightedCell = -1;
    }
  }

  private getCellAtPosition(x: number, y: number): number {
    const { width } = this.scale;
    const boardW = GameSettings.board.width;
    const boardH = GameSettings.board.height;
    const boardX = (width - boardW) / 2;
    const aiHandY = GameSettings.positions.aiHandY;
    const boardY =
      aiHandY + GameSettings.card.handHeight + GameSettings.board.topMargin;

    if (
      x >= boardX &&
      x < boardX + boardW &&
      y >= boardY &&
      y < boardY + boardH
    ) {
      const cellW = boardW / 3;
      const cellH = boardH / 3;
      const col = Math.floor((x - boardX) / cellW);
      const row = Math.floor((y - boardY) / cellH);
      return row * 3 + col;
    }

    return -1;
  }

  private placeCard(handIndex: number, cellIndex: number): void {
    const card = this.playerHand[handIndex];
    this.board[cellIndex] = card;

    // Check captures
    const { captures, ruleApplied } = calculateCaptures(
      cellIndex,
      card,
      this.board,
      this.activeRules
    );

    // Apply captures
    captures.forEach((captureIndex) => {
      if (
        this.board[captureIndex] &&
        this.board[captureIndex]!.owner !== card.owner
      ) {
        const oldOwner = this.board[captureIndex]!.owner;
        this.board[captureIndex]!.owner = card.owner;

        // Update scores
        if (oldOwner === "ai") {
          this.aiScore--;
          this.playerScore++;
        }

        // Play flip sound
        this.playFlipSound();

        // Add flip animation
        this.flippingCards.push({ index: captureIndex, progress: 0, ease: 0 });
      }
    });

    if (ruleApplied) {
      this.showRuleMessage(ruleApplied);
    }

    // Remove from hand
    this.playerHand.splice(handIndex, 1);

    // Update visuals
    this.updateBoard();
    this.createHands();
    this.updateUI();

    // Check game end
    if (this.isGameOver()) {
      this.endGame();
    } else {
      this.currentPlayer = "ai";
      this.time.delayedCall(1000, () => this.aiMove());
    }

    // Haptic feedback
    try {
      window.FarcadeSDK.singlePlayer.actions.hapticFeedback();
    } catch (e) {
      console.warn("Haptic feedback failed:", e);
    }
  }

  private aiMove(): void {
    if (this.currentPlayer !== "ai" || this.gameState !== "playing") return;

    const move = calculateAIMove(this.board, this.aiHand, this.activeRules);

    if (!move) {
      this.endGame();
      return;
    }

    const { cell, cardIndex } = move;
    const card = this.aiHand[cardIndex];
    this.board[cell] = card;

    // Check captures
    const { captures, ruleApplied } = calculateCaptures(
      cell,
      card,
      this.board,
      this.activeRules
    );

    // Apply captures
    captures.forEach((captureIndex) => {
      if (
        this.board[captureIndex] &&
        this.board[captureIndex]!.owner !== card.owner
      ) {
        const oldOwner = this.board[captureIndex]!.owner;
        this.board[captureIndex]!.owner = card.owner;

        // Update scores
        if (oldOwner === "player") {
          this.playerScore--;
          this.aiScore++;
        }

        // Play flip sound
        this.playFlipSound();

        // Add flip animation
        this.flippingCards.push({ index: captureIndex, progress: 0, ease: 0 });
      }
    });

    if (ruleApplied) {
      this.showRuleMessage(ruleApplied);
    }

    // Remove from hand
    this.aiHand.splice(cardIndex, 1);

    // Update visuals
    this.updateBoard();
    this.createHands();
    this.updateUI();

    // Check game end
    if (this.isGameOver()) {
      this.endGame();
    } else {
      this.currentPlayer = "player";
    }
  }

  private isGameOver(): boolean {
    return (
      this.board.every((cell) => cell !== null) ||
      (this.playerHand.length === 0 && this.aiHand.length === 0)
    );
  }

  private endGame(): void {
    this.gameState = "gameOver";
    if (this.timerEvent) {
      this.timerEvent.destroy();
    }

    if (this.playerScore > this.aiScore) {
      // Player wins - add score and allow card steal
      this.totalScore += Math.floor(
        10000 * Math.max(1, 2 - this.gameTime / 60)
      );
      this.time.delayedCall(2000, () => {
        this.clearGameElements();
        this.showCardStealScreen();
      });
    } else if (this.playerScore === this.aiScore) {
      // Draw - restart level
      this.time.delayedCall(2000, () => {
        this.clearGameElements();
        this.initGame();
      });
    } else {
      // AI wins - game over
      this.showGameOverScreen();
      this.time.delayedCall(2000, () => {
        try {
          const finalScore =
            this.level === 1 && this.playerScore <= this.aiScore
              ? Math.max(this.totalScore, 100)
              : this.totalScore;
          window.FarcadeSDK.singlePlayer.actions.gameOver({
            score: finalScore,
          });
        } catch (e) {
          console.warn("Game over SDK call failed:", e);
        }
      });
    }
  }

  private showGameOverScreen(): void {
    const { width, height } = this.scale;

    this.gameOverContainer = this.add.container(0, 0);

    const bg = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0xfff59d,
      0.9
    );

    const result =
      this.playerScore > this.aiScore
        ? "You Win!"
        : this.playerScore < this.aiScore
        ? "AI Wins!"
        : "DRAW";

    const resultText = this.add
      .text(width / 2, height / 2, result, {
        fontFamily: "Bubblegum Sans, Arial",
        fontSize: "36px",
        color: "#000000",
      })
      .setOrigin(0.5);

    this.gameOverContainer.add([bg, resultText]);
  }

  private clearGameElements(): void {
    this.boardContainer.removeAll(true);
    this.playerHandContainer.removeAll(true);
    this.aiHandContainer.removeAll(true);
    this.gameOverContainer?.destroy();
    this.boardSprites = Array(9).fill(null);
    this.playerHandSprites = [];
    this.aiHandSprites = [];
  }

  private updateBoard(): void {
    const { width } = this.scale;
    const boardW = GameSettings.board.width;
    const boardH = GameSettings.board.height;
    const boardX = (width - boardW) / 2;
    const aiHandY = GameSettings.positions.aiHandY;
    const boardY =
      aiHandY + GameSettings.card.handHeight + GameSettings.board.topMargin;
    const cellW = boardW / 3;
    const cellH = boardH / 3;

    // Remove old card sprites from board
    this.boardSprites.forEach((sprite) => {
      if (sprite) sprite.destroy();
    });
    this.boardSprites = Array(9).fill(null);

    // Add current board cards
    this.board.forEach((card, i) => {
      if (card) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        const x = boardX + col * cellW + cellW / 2;
        const y = boardY + row * cellH + cellH / 2;

        const cardSprite = this.createCardSprite(
          card,
          x,
          y,
          GameSettings.card.width,
          GameSettings.card.height,
          false
        );
        this.boardSprites[i] = cardSprite;
        this.boardContainer.add(cardSprite);
      }
    });
  }

  private resetHandPositions(): void {
    const { width } = this.scale;
    const handCardW = GameSettings.card.handWidth;
    const handCardH = GameSettings.card.handHeight;
    const boardW = GameSettings.board.width;
    const boardH = GameSettings.board.height;
    const aiHandY = GameSettings.positions.aiHandY;
    const boardY = aiHandY + handCardH + GameSettings.board.topMargin;
    const playerHandY = boardY + boardH + 20;

    const playerTotalWidth = this.playerHand.length * handCardW;
    const playerStartX = (width - playerTotalWidth) / 2 + handCardW / 2;

    this.playerHandSprites.forEach((sprite, index) => {
      const x = playerStartX + index * handCardW;
      const y = playerHandY + handCardH / 2;
      sprite.setPosition(x, y);
    });
  }

  private updateUI(): void {
    if (this.scoreText) {
      this.scoreText.setText(`Score: ${this.totalScore}`);
    }
    if (this.playerScoreText) {
      this.playerScoreText.setText(`YOU\n${this.playerScore}`);
    }
    if (this.aiScoreText) {
      this.aiScoreText.setText(`AI\n${this.aiScore}`);
    }
  }

  private updateTimerDisplay(): void {
    if (this.timerText) {
      const minutes = Math.floor(this.gameTime / 60);
      const seconds = this.gameTime % 60;
      this.timerText.setText(
        `${minutes}:${seconds.toString().padStart(2, "0")}`
      );
    }
  }

  private showStartMessage(text: string): void {
    this.startMessage = { text, opacity: 1, time: Date.now() };

    if (this.messageText) {
      const bgColor =
        text === "Player Starts!"
          ? GameSettings.colors.playerCardHex
          : GameSettings.colors.aiCardHex;
      this.messageText.setBackgroundColor(bgColor);
      this.messageText.setText(text);
      this.messageText.setVisible(true);

      this.tweens.add({
        targets: this.messageText,
        alpha: 0,
        delay: 2000,
        duration: 1000,
        onComplete: () => {
          this.messageText?.setVisible(false);
          this.messageText?.setAlpha(1);
        },
      });
    }
  }

  private showRuleMessage(text: string): void {
    this.ruleMessage = { text, opacity: 1, time: Date.now() };

    if (this.ruleMessageText) {
      this.ruleMessageText.setText(text);
      this.ruleMessageText.setVisible(true);

      this.tweens.add({
        targets: this.ruleMessageText,
        alpha: 0,
        delay: 2000,
        duration: 1000,
        onComplete: () => {
          this.ruleMessageText?.setVisible(false);
          this.ruleMessageText?.setAlpha(1);
        },
      });
    }
  }

  private playFlipSound(): void {
    if (this.flipSound && !this.flipSound.muted) {
      this.flipSound.currentTime = 0;
      this.flipSound.play().catch(() => {});
    }
  }

  update(time: number, delta: number): void {
    // Handle flip animations
    this.flippingCards = this.flippingCards.filter((flip) => {
      flip.progress += delta / 500;
      if (flip.progress >= 1) {
        return false;
      }
      return true;
    });
  }
}

export default GameScene;
