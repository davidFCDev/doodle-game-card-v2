/**
 * Game Types for Doodle Cards Game
 */

import type { CardData } from "./CardDatabase";

export type Owner = "player" | "ai";
export type RuleType = "Open" | "Equal" | "Sum" | "Chain";

export interface GameCard extends CardData {
  owner: Owner;
  imageIndex: number;
}

export interface FlippingCard {
  index: number;
  progress: number;
  ease: number;
}

export interface Message {
  text: string;
  opacity: number;
  time: number;
}

export interface TierDistribution {
  S?: number;
  A?: number;
  B?: number;
  C?: number;
}

export interface LevelDistribution {
  player: TierDistribution;
  ai: TierDistribution;
}

export type GameState =
  | "tutorial"
  | "levelScreen"
  | "cardSelection"
  | "cardSteal"
  | "playing"
  | "gameOver";

export default {};
