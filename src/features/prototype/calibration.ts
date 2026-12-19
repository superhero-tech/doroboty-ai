import { z } from "zod";

const identifier = z
  .string()
  .min(1)
  .max(100)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);
export const calibrationPriorities = {
  must_have: { label: "Must have", weight: 1 },
  should_have: { label: "Should have", weight: 0.8 },
  nice_to_have: { label: "Nice to have", weight: 0.6 },
} as const;

const questionSchema = z.object({
  id: identifier,
  text: z.string().trim().min(1).max(2000),
  priority: z.enum(["must_have", "should_have", "nice_to_have"]),
  options: z
    .array(
      z.object({
        id: identifier,
        text: z.string().trim().min(1).max(500),
        points: z.number().finite().nonnegative(),
      }),
    )
    .min(2)
    .max(8),
});

export const calibrationSchema = z
  .object({
    questions: z.array(questionSchema).min(1),
    openQuestion: z.string().trim().max(2000).optional(),
  })
  .superRefine((value, ctx) => {
    if (new Set(value.questions.map((q) => q.id)).size !== value.questions.length)
      ctx.addIssue({ code: "custom", message: "Duplicate question identifiers" });
    value.questions.forEach((question, index) => {
      if (
        new Set(question.options.map((o) => o.id)).size !== question.options.length ||
        new Set(question.options.map((o) => o.text.toLocaleLowerCase("pl"))).size !==
          question.options.length
      )
        ctx.addIssue({
          code: "custom",
          path: ["questions", index, "options"],
          message: "Odpowiedzi muszą się różnić.",
        });
    });
  });

const answersSchema = z.array(z.object({ questionId: identifier, optionId: identifier }));
export const calibrationInputSchema = z.object({
  answers: answersSchema,
  openAnswer: z.string().trim().max(12000),
});
export type CalibrationInput = z.infer<typeof calibrationInputSchema>;
export const calibrationResponseSchema = z
  .object({
    id: identifier,
    jobId: identifier,
    companyId: identifier,
    candidateId: identifier,
    candidateName: z.string().trim().min(1).max(200),
    jobTitle: z.string().trim().min(1).max(200),
    submittedAt: z.iso.datetime(),
    configuration: calibrationSchema,
    answers: answersSchema,
    openAnswer: z.string().trim().max(12000),
  })
  .superRefine((response, ctx) => {
    const { questions } = response.configuration;
    if (
      response.answers.length !== questions.length ||
      new Set(response.answers.map((a) => a.questionId)).size !== questions.length ||
      questions.some(
        (q) =>
          !q.options.some((o) =>
            response.answers.some((a) => a.questionId === q.id && a.optionId === o.id),
          ),
      )
    ) {
      ctx.addIssue({ code: "custom", message: "Wybierz jedną odpowiedź na każde pytanie." });
      return;
    }
    if (!response.configuration.openQuestion && response.openAnswer)
      ctx.addIssue({ code: "custom", message: "Brak pytania otwartego." });
    const score = scoreCalibration(response);
    if (!Number.isFinite(score.total) || !Number.isFinite(score.maximum))
      ctx.addIssue({ code: "custom", message: "Punktacja jest zbyt duża." });
  });

export type CalibrationConfiguration = z.infer<typeof calibrationSchema>;
export type CalibrationResponse = z.infer<typeof calibrationResponseSchema>;
export type CalibrationAnswers = z.infer<typeof answersSchema>;

const round = (value: number) => Math.round(value * 100) / 100;

/** Score only the submitted recruiter-owned snapshot, never candidate-supplied points. */
export function scoreCalibration(response: Pick<CalibrationResponse, "configuration" | "answers">) {
  const questions = response.configuration.questions.map((question) => {
    const answer = response.answers.find((a) => a.questionId === question.id);
    const option = question.options.find((o) => o.id === answer?.optionId)!;
    const { weight } = calibrationPriorities[question.priority];
    return {
      question,
      option,
      weight,
      points: round(option.points * weight),
      maximum: round(Math.max(...question.options.map((o) => o.points)) * weight),
    };
  });
  return {
    questions,
    total: round(questions.reduce((total, q) => total + q.points, 0)),
    maximum: round(questions.reduce((total, q) => total + q.maximum, 0)),
  };
}

export const formatCalibrationPoints = (points: number) =>
  new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 2 }).format(points);
