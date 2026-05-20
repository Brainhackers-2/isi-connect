import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email('Email invalide'),
  password: z
    .string()
    .min(6, 'Le mot de passe doit contenir au moins 6 caractères'),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .min(3, 'Le nom doit contenir au moins 3 caractères')
      .max(50, 'Le nom est trop long'),
    email: z
      .string()
      .min(1, "L'email est requis")
      .email('Email invalide'),
    password: z
      .string()
      .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
      .regex(/[A-Z]/, 'Le mot de passe doit contenir une majuscule')
      .regex(/[0-9]/, 'Le mot de passe doit contenir un chiffre'),
    confirmPassword: z.string().min(1, 'Veuillez confirmer le mot de passe'),
    filiere: z.string().min(1, 'Veuillez sélectionner votre filière'),
    niveau: z.string().min(1, 'Veuillez sélectionner votre niveau'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, "L'email est requis")
    .email('Email invalide'),
});

export const uploadDocumentSchema = z.object({
  title: z
    .string()
    .min(3, 'Le titre doit contenir au moins 3 caractères')
    .max(100, 'Le titre est trop long'),
  description: z.string().max(500, 'La description est trop longue').optional(),
  categoryId: z.string().min(1, 'Veuillez sélectionner une catégorie'),
});
