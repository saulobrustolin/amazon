import { z } from "zod"
import { api } from "@/lib/api"

export const loginSchema = z.object({
  email: z.email("E-mail inválido"),
  password: z.string().min(8, "A senha deve ter pelo menos 8 caracteres"),
})

export type LoginInput = z.infer<typeof loginSchema>

type LoginResponse = { token: string }

export async function login(data: LoginInput) {
  await api.post<LoginResponse>("/auth/login", data);
}