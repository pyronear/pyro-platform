import * as z from 'zod/v4';

import { callManagement } from './cameraManagement';

const telegramSchema = z.object({
  bot: z.nullable(z.string()),
  destinatari: z.array(
    z.object({ id: z.number(), nome: z.string(), classifica: z.boolean() })
  ),
  richieste: z.array(
    z.object({ id: z.number(), nome: z.string(), tipo: z.string() })
  ),
  foto: z.boolean(),
  mappa: z.boolean(),
  sicurezza_minima: z.number(),
  silenziate: z.array(z.number()),
  esempi: z.object({
    wildfire_smoke: z.number(),
    other_smoke: z.number(),
    other: z.number(),
  }),
});
export type TelegramStatus = z.infer<typeof telegramSchema>;
export type TelegramSettings = Pick<
  TelegramStatus,
  'destinatari' | 'foto' | 'mappa' | 'sicurezza_minima' | 'silenziate'
>;

export const getTelegram = async () =>
  telegramSchema.parse(await callManagement('get', '/telegram'));

export const saveTelegram = async (settings: TelegramSettings) => {
  await callManagement('put', '/telegram', settings);
};

export const rejectTelegramRequest = async (id: number) => {
  await callManagement('delete', `/telegram/richieste/${id.toString()}`);
};

export const sendTelegramTest = async (id: number) => {
  await callManagement('post', `/telegram/prova/${id.toString()}`);
};

export const changeTelegramToken = async (token: string) =>
  z
    .object({ bot: z.string() })
    .parse(await callManagement('post', '/telegram/token', { token }));
