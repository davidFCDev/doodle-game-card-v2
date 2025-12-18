/**
 * Card Database for Doodle Cards Game
 * Contains all card definitions with their tiers, values, and images
 */

export interface CardData {
  id: number;
  tier: "S" | "A" | "B" | "C";
  values: [number, number, number, number]; // [top, right, bottom, left]
  image: string;
}

export const cardDatabase: CardData[] = [
  {
    id: 1,
    tier: "S",
    values: [10, 9, 5, 7],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/1-ExwYuKGLjStNRd4GiKHZndm9EKqWAt.png?ul1A",
  },
  {
    id: 2,
    tier: "S",
    values: [5, 6, 10, 10],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/2-BU29KhME6iAmILNw9Bhsy2Icg3lFA0.png?cw6J",
  },
  {
    id: 3,
    tier: "S",
    values: [7, 6, 8, 10],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/3-PBgAK9IJEZvszAg5FZIzGXZnoPDLcm.png?MPs6",
  },
  {
    id: 4,
    tier: "S",
    values: [8, 10, 7, 6],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/4-slgpykChed340x6dLBeCXbaGuV5FO6.png?uBxr",
  },
  {
    id: 5,
    tier: "S",
    values: [8, 9, 7, 8],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/5-ikFFQ3BIezTKMlTmpRznhlH7y0Fbsp.png?0BoN",
  },
  {
    id: 6,
    tier: "A",
    values: [9, 7, 4, 7],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/6-HkEFxeGOKcNVEaR82zsukSIGBtQBks.png?hIJr",
  },
  {
    id: 7,
    tier: "A",
    values: [3, 9, 9, 6],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/7-cHzcIh0oKwXNUtgkkKJiAU1MTGfAsQ.png?fiiZ",
  },
  {
    id: 8,
    tier: "A",
    values: [7, 4, 7, 9],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/8-DZS8KOk2qZBi0v5tP7iW401hYVc8Qu.png?L3Rr",
  },
  {
    id: 9,
    tier: "A",
    values: [7, 10, 5, 5],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/9-pXmUVnNky0R0ponhXo3P42ppOc04gk.png?auwC",
  },
  {
    id: 10,
    tier: "A",
    values: [7, 8, 6, 7],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/10-wwWnkEla4IZ8qTfUHlMCAZr4WtkTyw.png?Hhyl",
  },
  {
    id: 11,
    tier: "B",
    values: [8, 5, 3, 7],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/11-CKCZ94w9VD4RnHvHq4XxHBInsKgV8I.png?Avbq",
  },
  {
    id: 12,
    tier: "B",
    values: [4, 7, 9, 3],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/12-cieZwEnCkpMsdVdNzpKssncWIuaIEi.png?Rpvj",
  },
  {
    id: 13,
    tier: "B",
    values: [6, 3, 6, 8],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/13-7ZVc1rSmvtU1WAykekbx3yWYRHJQj3.png?QMKT",
  },
  {
    id: 14,
    tier: "B",
    values: [6, 9, 5, 3],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/14-Ty3eeeUt8IdXrh5R1rajGGTKgktmRK.png?LyJR",
  },
  {
    id: 15,
    tier: "B",
    values: [5, 8, 6, 5],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/15-LldmjA8jW9W8kxy5ueuJTlgWLU1qmI.png?Zy2s",
  },
  {
    id: 16,
    tier: "C",
    values: [7, 3, 2, 8],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/16-1Cf3WrHYWRgpQBwsBKlNERueBe5JMS.png?4GaF",
  },
  {
    id: 17,
    tier: "C",
    values: [3, 5, 7, 4],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/17-gUNia3iCO5WjLBxLXs1Py7I4vCNYP8.png?tyZR",
  },
  {
    id: 18,
    tier: "C",
    values: [2, 3, 6, 8],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/18-6ysmKy5a7RuFa2BemcvTQJqFwqATfh.png?F7ev",
  },
  {
    id: 19,
    tier: "C",
    values: [5, 9, 1, 2],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/19-otgVkkN5BljFU8K8hCbKFoVRbMf8xl.png?b8Up",
  },
  {
    id: 20,
    tier: "C",
    values: [7, 5, 1, 4],
    image:
      "https://lqy3lriiybxcejon.public.blob.vercel-storage.com/060ff0c1-c339-4166-bda7-f0672943354c/20-p4ggD281U6gzzr4yt9WxisrGIQWtZa.png?rIdo",
  },
];

export default cardDatabase;
