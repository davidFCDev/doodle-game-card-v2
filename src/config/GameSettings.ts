/**
 * Game Settings for Doodle Cards Game
 * Centralized configuration for all tunable game parameters
 */

export const GameSettings = {
  canvas: {
    width: 500,
    height: 800,
  },

  // Board dimensions
  board: {
    width: 360,
    height: 504,
    cellWidth: 120,
    cellHeight: 168,
    topMargin: 20,
  },

  // Card dimensions
  card: {
    width: 120,
    height: 168,
    handWidth: 90,
    handHeight: 126,
  },

  // Positions
  positions: {
    aiHandY: 50,
  },

  // Colors
  colors: {
    playerCard: 0xff9999,
    aiCard: 0x7ac7e8,
    playerCardHex: "#FF9999",
    aiCardHex: "#7AC7E8",
    background: 0xfff59d,
    textDark: "#333333",
    textLight: "#ffffff",
  },

  // Audio URLs
  audio: {
    flipSound:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/wknmNHLS2O2r/flipcard-bJDvwWtrcVtiVAIubenJxDbVBd1CXY.mp3?qmdN",
    musicTracks: [
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/audio1-rh1BfDdt4GbQfDdUkTFWCPhoGcMxEu.mp3?6BEf",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/audio2-HqROPeNOGEf1FGg3SWKejaJgnEnQ0h.mp3?quzu",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/audio3-VkEvv7QYKKOQAGHQpygmGtc8HXZXmA.mp3?oiGC",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/audio4-IwWBdai98XYDCB58u8qJbwA7kWMDSx.mp3?gte4",
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/audio5-nu8WsVR2CSdievDybTsOIR3KlIkPGH.mp3?7z5g",
    ],
  },

  // Images
  images: {
    board:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/tablero-rGyjVSProQPIlgl10IBuz2B7tFcG7L.png?Qgte",
    cardBack:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/backcard-hxpdXPOUTlc1k43gOnIgMAAoNMw9se.png?iZPq",
    logo: "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/Doodler%20%281%29-vNDuUzUIwuGvpWupYGYjD5BRHdw2Fn.png?0P3q",
  },

  // Opponent names
  opponentNames: [
    "Maximus Scribble",
    "Captain Ink",
    "ZigZag the Crooked",
    "Mister Smudge",
    "Loony Line",
    "Doodlebot 3000",
    "Evil Pen",
    "The Eraser of Doom",
    "Dr. Doodleline",
    "The Phantom Blot",
  ],
};

export default GameSettings;
