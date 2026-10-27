// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Benjamin Benno Falkner

export type Question = {
  value: number;
  question: string;
  answer: string;
};

export type Category = {
  title: string;
  questions: Question[];
};

export type Quiz = {
  categories: Category[];
};

export type QuizCollection = Record<string, Quiz>;

export type TeamScore = {
  name: string;
  score: number;
};
