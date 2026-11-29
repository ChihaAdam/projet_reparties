import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../api/client';
import { chatService } from './chatService';

vi.mock('../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

const getMock = vi.mocked(apiClient.get);
const postMock = vi.mocked(apiClient.post);

const chat = { id: 1, title: 'Nouveau chat', createdAt: 1000 };
const message = { id: 2, author: 'assistant' as const, content: 'Bonjour !', createdAt: 2000 };

describe('chatService', () => {
  beforeEach(() => {
    getMock.mockReset();
    postMock.mockReset();
  });

  it('recupere la liste des chats', async () => {
    getMock.mockResolvedValue({ data: [chat] });

    expect(await chatService.listChats()).toEqual([chat]);
    expect(getMock).toHaveBeenCalledWith('/api/chats');
  });

  it('cree un chat avec le premier message et le titre genere', async () => {
    const detail = { ...chat, title: 'Titre genere', messages: [message] };
    postMock.mockResolvedValue({ data: detail });

    expect(await chatService.startChat('Bonjour')).toEqual(detail);
    expect(postMock).toHaveBeenCalledWith('/api/chats', { content: 'Bonjour' });
  });

  it('recupere le detail et les messages d un chat', async () => {
    getMock.mockResolvedValue({ data: { ...chat, messages: [message] } });

    expect(await chatService.getChat(1)).toEqual({ ...chat, messages: [message] });
    expect(getMock).toHaveBeenCalledWith('/api/chats/1');
  });

  it('envoie un message et recupere la reponse du modele', async () => {
    postMock.mockResolvedValue({ data: message });

    expect(await chatService.sendMessage(1, 'Bonjour')).toEqual(message);
    expect(postMock).toHaveBeenCalledWith('/api/chats/1/messages', { content: 'Bonjour' });
  });

  it('transforme une erreur de la gateway en ApiError', async () => {
    getMock.mockRejectedValue({
      isAxiosError: true,
      response: {
        status: 403,
        data: { error: { code: 'FORBIDDEN', message: 'Accès refusé à ce chat' } },
      },
    });

    await expect(chatService.getChat(1)).rejects.toMatchObject({
      name: 'ApiError',
      code: 'FORBIDDEN',
      status: 403,
    });
  });
});
