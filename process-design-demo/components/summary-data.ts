"use client";

import { problemStatement } from "@/components/defining-the-problem-step";
import { DETAIL_QUESTIONS } from "@/components/detail-ideas-step";
import { problemNotes, useChosenProblem } from "@/components/discovering-problems-step";
import { ideaNotes } from "@/components/ideas-step";
import { usePriorityNotes } from "@/components/steps/step-5-prioritise";
import { useAssignTaskAnswer } from "@/components/steps/step-6-who-does-what";
import { detailAnswers } from "@/lib/detail-answers";
import {
  buildSummaryMarkdown,
  downloadMarkdown,
  summaryFileName,
  type SummaryData,
} from "@/lib/summary-markdown";

// Every step's Answer: the Summary File's content without its date.
export type SummaryAnswers = Omit<SummaryData, "date">;

// Every step's Answer, collected in one place for the Summary page and the Summary File.
export function useSummaryData(): SummaryAnswers {
  const { people, owned } = useAssignTaskAnswer();
  return {
    problems: problemNotes.useStored(),
    chosenProblemId: useChosenProblem()?.id,
    statement: problemStatement.useStored()[0],
    ideas: ideaNotes.useStored(),
    detailQuestions: DETAIL_QUESTIONS,
    detailAnswers: detailAnswers.useStored(),
    priorities: usePriorityNotes(),
    people,
    owned,
  };
}

// Downloads the Summary File, dated today.
export function downloadSummaryFile(data: SummaryAnswers) {
  const date = new Date();
  downloadMarkdown(summaryFileName(date), buildSummaryMarkdown({ ...data, date }));
}
