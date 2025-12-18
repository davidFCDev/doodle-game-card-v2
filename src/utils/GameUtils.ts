/**
 * Game Utilities for Doodle Cards Game
 */

import { cardDatabase, type CardData } from "./CardDatabase";
import type { GameCard, RuleType, TierDistribution } from "./GameTypes";

/**
 * Get tier distribution based on level
 */
export function getTierDistribution(level: number): {
  player: TierDistribution;
  ai: TierDistribution;
} {
  const playerDist: TierDistribution = { C: 3, B: 2 };
  let aiDist: TierDistribution;

  switch (level) {
    case 1:
      aiDist = { C: 5 };
      break;
    case 2:
      aiDist = { C: 3, B: 2 };
      break;
    case 3:
      aiDist = { B: 3, A: 2 };
      break;
    case 4:
      aiDist = { B: 3, A: 1, S: 1 };
      break;
    case 5:
      aiDist = { A: 3, S: 2 };
      break;
    case 6:
      aiDist = { A: 2, S: 3 };
      break;
    case 7:
      aiDist = { A: 1, S: 4 };
      break;
    default:
      aiDist = { S: 5 };
  }

  return { player: playerDist, ai: aiDist };
}

/**
 * Generate a hand of cards based on distribution
 */
export function generateHand(
  distribution: TierDistribution,
  owner: "player" | "ai",
  availableCards: CardData[]
): GameCard[] {
  const hand: GameCard[] = [];
  const tiers = Object.keys(distribution) as Array<keyof TierDistribution>;
  let tempCards = [...availableCards];

  for (const tier of tiers) {
    const count = distribution[tier] || 0;
    const tierCards = tempCards.filter((card) => card.tier === tier);

    for (let i = 0; i < count && tierCards.length > 0; i++) {
      const index = Math.floor(Math.random() * tierCards.length);
      const card: GameCard = {
        ...tierCards[index],
        owner,
        imageIndex: cardDatabase.findIndex((c) => c.id === tierCards[index].id),
      };
      hand.push(card);
      tempCards = tempCards.filter((c) => c.id !== card.id);
      tierCards.splice(index, 1);
    }
  }

  // Fill remaining slots if needed
  while (hand.length < 5 && tempCards.length > 0) {
    const index = Math.floor(Math.random() * tempCards.length);
    const card: GameCard = {
      ...tempCards[index],
      owner,
      imageIndex: cardDatabase.findIndex((c) => c.id === tempCards[index].id),
    };
    hand.push(card);
    tempCards = tempCards.filter((c) => c.id !== card.id);
  }

  return hand.slice(0, 5);
}

/**
 * Get rules for a specific level
 */
export function getLevelRules(level: number): RuleType[] {
  if (level === 1) return ["Open"];
  if (level === 2) return ["Open", "Sum"];
  if (level === 3) return ["Equal"];
  if (level === 4) return ["Sum", "Chain"];
  if (level === 5) return ["Sum"];
  if (level === 6) return ["Equal", "Chain"];
  if (level === 7) return ["Equal"];
  if (level === 8) return ["Sum", "Chain"];
  if (level === 9) return ["Sum"];
  if (level === 10) return ["Equal", "Chain"];

  const cycle: RuleType[][] = [["Sum"], ["Equal", "Chain"], ["Sum"]];
  const ruleIndex = (level - 11) % 3;
  return cycle[ruleIndex];
}

/**
 * Calculate captures when placing a card
 */
export function calculateCaptures(
  index: number,
  card: GameCard,
  board: (GameCard | null)[],
  activeRules: RuleType[]
): { captures: number[]; ruleApplied: string | null } {
  const row = Math.floor(index / 3);
  const col = index % 3;
  let captures: number[] = [];
  let specialCaptures: number[] = [];
  let chainCaptures: number[] = [];
  let ruleApplied: string | null = null;

  // Basic captures (higher value wins)
  if (row > 0 && board[index - 3] && board[index - 3]!.owner !== card.owner) {
    if (card.values[0] > board[index - 3]!.values[2]) {
      captures.push(index - 3);
    }
  }
  if (col < 2 && board[index + 1] && board[index + 1]!.owner !== card.owner) {
    if (card.values[1] > board[index + 1]!.values[3]) {
      captures.push(index + 1);
    }
  }
  if (row < 2 && board[index + 3] && board[index + 3]!.owner !== card.owner) {
    if (card.values[2] > board[index + 3]!.values[0]) {
      captures.push(index + 3);
    }
  }
  if (col > 0 && board[index - 1] && board[index - 1]!.owner !== card.owner) {
    if (card.values[3] > board[index - 1]!.values[1]) {
      captures.push(index - 1);
    }
  }

  // Equal rule
  if (activeRules.includes("Equal")) {
    const equalMatches: Array<{ index: number; owner: "player" | "ai" }> = [];

    if (row > 0 && board[index - 3]) {
      if (card.values[0] === board[index - 3]!.values[2]) {
        equalMatches.push({ index: index - 3, owner: board[index - 3]!.owner });
      }
    }
    if (col < 2 && board[index + 1]) {
      if (card.values[1] === board[index + 1]!.values[3]) {
        equalMatches.push({ index: index + 1, owner: board[index + 1]!.owner });
      }
    }
    if (row < 2 && board[index + 3]) {
      if (card.values[2] === board[index + 3]!.values[0]) {
        equalMatches.push({ index: index + 3, owner: board[index + 3]!.owner });
      }
    }
    if (col > 0 && board[index - 1]) {
      if (card.values[3] === board[index - 1]!.values[1]) {
        equalMatches.push({ index: index - 1, owner: board[index - 1]!.owner });
      }
    }

    if (equalMatches.length >= 2) {
      const opponentCaptures = equalMatches
        .filter((m) => m.owner !== card.owner)
        .map((m) => m.index);
      specialCaptures.push(...opponentCaptures);
      captures.push(...opponentCaptures);
      if (opponentCaptures.length > 0) {
        ruleApplied = "EQUAL Applied!";
      }
    }
  }

  // Sum rule
  if (activeRules.includes("Sum")) {
    const sumMatches: Array<{
      index: number;
      sum: number;
      owner: "player" | "ai";
    }> = [];

    if (row > 0 && board[index - 3]) {
      sumMatches.push({
        index: index - 3,
        sum: card.values[0] + board[index - 3]!.values[2],
        owner: board[index - 3]!.owner,
      });
    }
    if (col < 2 && board[index + 1]) {
      sumMatches.push({
        index: index + 1,
        sum: card.values[1] + board[index + 1]!.values[3],
        owner: board[index + 1]!.owner,
      });
    }
    if (row < 2 && board[index + 3]) {
      sumMatches.push({
        index: index + 3,
        sum: card.values[2] + board[index + 3]!.values[0],
        owner: board[index + 3]!.owner,
      });
    }
    if (col > 0 && board[index - 1]) {
      sumMatches.push({
        index: index - 1,
        sum: card.values[3] + board[index - 1]!.values[1],
        owner: board[index - 1]!.owner,
      });
    }

    const sums = sumMatches.map((m) => m.sum);
    const commonSum = sums.find((sum, i) => sums.indexOf(sum) !== i);
    if (
      commonSum &&
      sumMatches.filter((m) => m.sum === commonSum).length >= 2
    ) {
      const opponentCaptures = sumMatches
        .filter((m) => m.sum === commonSum && m.owner !== card.owner)
        .map((m) => m.index);
      specialCaptures.push(...opponentCaptures);
      captures.push(...opponentCaptures);
      if (opponentCaptures.length > 0) {
        ruleApplied = "SUM Applied!";
      }
    }
  }

  // Remove duplicates
  captures = [...new Set(captures)];
  chainCaptures.push(...captures);

  // Chain rule
  if (activeRules.includes("Chain") && specialCaptures.length >= 2) {
    specialCaptures.forEach((chainIndex) => {
      const chainRow = Math.floor(chainIndex / 3);
      const chainCol = chainIndex % 3;
      const chainCard = board[chainIndex]!;
      const newOwner = card.owner;

      let newCaptures: number[] = [];

      if (
        chainRow > 0 &&
        board[chainIndex - 3] &&
        board[chainIndex - 3]!.owner !== newOwner
      ) {
        if (chainCard.values[0] > board[chainIndex - 3]!.values[2]) {
          newCaptures.push(chainIndex - 3);
        }
      }
      if (
        chainCol < 2 &&
        board[chainIndex + 1] &&
        board[chainIndex + 1]!.owner !== newOwner
      ) {
        if (chainCard.values[1] > board[chainIndex + 1]!.values[3]) {
          newCaptures.push(chainIndex + 1);
        }
      }
      if (
        chainRow < 2 &&
        board[chainIndex + 3] &&
        board[chainIndex + 3]!.owner !== newOwner
      ) {
        if (chainCard.values[2] > board[chainIndex + 3]!.values[0]) {
          newCaptures.push(chainIndex + 3);
        }
      }
      if (
        chainCol > 0 &&
        board[chainIndex - 1] &&
        board[chainIndex - 1]!.owner !== newOwner
      ) {
        if (chainCard.values[3] > board[chainIndex - 1]!.values[1]) {
          newCaptures.push(chainIndex - 1);
        }
      }

      newCaptures = [...new Set(newCaptures)].filter(
        (idx) => !chainCaptures.includes(idx)
      );
      chainCaptures.push(...newCaptures);
    });

    if (chainCaptures.length > captures.length) {
      ruleApplied = "CHAIN Applied!";
    }
  }

  return { captures: [...new Set(chainCaptures)], ruleApplied };
}

/**
 * AI move calculation
 */
export function calculateAIMove(
  board: (GameCard | null)[],
  aiHand: GameCard[],
  activeRules: RuleType[]
): { cell: number; cardIndex: number } | null {
  const emptyCells = board
    .map((cell, i) => (cell ? -1 : i))
    .filter((i) => i >= 0);

  if (emptyCells.length === 0 || aiHand.length === 0) {
    return null;
  }

  let bestMove: { cell: number; cardIndex: number } | null = null;
  let bestScore = -1;

  emptyCells.forEach((cell) => {
    aiHand.forEach((card, cardIndex) => {
      const tempBoard = [...board];
      tempBoard[cell] = { ...card, owner: "ai" as const };

      const { captures } = calculateCaptures(
        cell,
        tempBoard[cell]!,
        tempBoard,
        activeRules
      );
      const score = captures.filter(
        (idx) => board[idx]?.owner === "player"
      ).length;

      if (score > bestScore) {
        bestScore = score;
        bestMove = { cell, cardIndex };
      }
    });
  });

  // If no captures possible, pick random
  if (!bestMove && emptyCells.length > 0 && aiHand.length > 0) {
    bestMove = {
      cell: emptyCells[Math.floor(Math.random() * emptyCells.length)],
      cardIndex: Math.floor(Math.random() * aiHand.length),
    };
  }

  return bestMove;
}

export default {
  getTierDistribution,
  generateHand,
  getLevelRules,
  calculateCaptures,
  calculateAIMove,
};
