import z from "zod";

export const createUserSchema = z.object({
    email: z.string().email(),
    hash_password: z.string(),
})

export type CreateUserDto  = z.infer<typeof createUserSchema>
