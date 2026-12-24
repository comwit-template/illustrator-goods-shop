import { z } from "zod";

/** 다음에 열 때 한 번 알려 달라는 신청. 알린 뒤에는 번호를 지운다. */
export const alertSchema = z.object({
  productId: z.string().min(1).max(100),
  phone: z
    .string()
    .trim()
    .transform((value) => value.replaceAll(/[ -]/g, ""))
    .pipe(
      z.string().regex(/^01[016789]\d{7,8}$/, "휴대폰 번호를 확인해 주세요."),
    ),
  agreed: z.literal(true, { message: "번호를 쓰는 데 동의해 주세요." }),
});
export type AlertInput = z.input<typeof alertSchema>;
