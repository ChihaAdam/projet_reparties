package com.projetreparties.gateway.clients;

import Model.ChatData;
import Model.ChatDetail;
import Model.ChatService;
import Model.ChatServiceHelper;
import Model.MessageData;
import Model.ModelException;
import com.projetreparties.gateway.config.GatewayConfig;
import com.projetreparties.gateway.dto.ChatDetailResponse;
import com.projetreparties.gateway.dto.ChatResponse;
import com.projetreparties.gateway.dto.MessageResponse;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ErrorCodes;
import org.omg.CORBA.ORB;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Properties;
import java.util.logging.Level;
import java.util.logging.Logger;

public final class CorbaModelClient implements ModelClient {
    private static final Logger LOGGER = Logger.getLogger(CorbaModelClient.class.getName());
    private final String corbaloc;
    private ORB orb;
    private volatile ChatService remoteService;

    public CorbaModelClient(GatewayConfig config) {
        this(config.getModelCorbaUrl());
    }

    public CorbaModelClient(String corbaloc) {
        this.corbaloc = corbaloc;
    }

    @Override
    public List<ChatResponse> listChats(long userId) {
        try {
            ChatData[] chats = remoteService().list_chats(userId);
            List<ChatResponse> result = new ArrayList<ChatResponse>(chats.length);
            for (ChatData chat : chats) {
                result.add(toChatResponse(chat));
            }
            return result;
        } catch (ModelException exception) {
            throw ErrorCodes.model(decodeError(exception.code), decodeError(exception.message));
        } catch (org.omg.CORBA.SystemException exception) {
            throw unavailable("listChats", exception);
        }
    }

    @Override
    public ChatDetailResponse getChat(long userId, long chatId) {
        try {
            return toChatDetail(remoteService().get_chat(userId, chatId));
        } catch (ModelException exception) {
            throw ErrorCodes.model(decodeError(exception.code), decodeError(exception.message));
        } catch (org.omg.CORBA.SystemException exception) {
            throw unavailable("getChat", exception);
        }
    }

    @Override
    public ChatDetailResponse sendFirstMessage(long userId, String content) {
        try {
            return toChatDetail(remoteService().send_first_message(userId, b64Encode(content)));
        } catch (ModelException exception) {
            throw ErrorCodes.model(decodeError(exception.code), decodeError(exception.message));
        } catch (org.omg.CORBA.SystemException exception) {
            throw unavailable("sendFirstMessage", exception);
        }
    }

    @Override
    public MessageResponse sendMessage(long userId, long chatId, String content) {
        try {
            return toMessageResponse(remoteService().send_message(userId, chatId, b64Encode(content)));
        } catch (ModelException exception) {
            throw ErrorCodes.model(decodeError(exception.code), decodeError(exception.message));
        } catch (org.omg.CORBA.SystemException exception) {
            throw unavailable("sendMessage", exception);
        }
    }

    private ChatService remoteService() {
        ChatService result = remoteService;
        if (result == null) {
            synchronized (this) {
                result = remoteService;
                if (result == null) {
                    try {
                        if (orb == null) {
                            System.setProperty("com.sun.CORBA.codeset.charsets", "0x05010001,0x00010109");
                            System.setProperty("com.sun.CORBA.codeset.wcharsets", "0x00010109,0x05010001");
                            Properties props = new Properties();
                            props.put("com.sun.CORBA.codeset.charsets", "0x05010001,0x00010109");
                            props.put("com.sun.CORBA.codeset.wcharsets", "0x00010109,0x05010001");
                            orb = ORB.init(new String[0], props);
                        }
                        org.omg.CORBA.Object reference = orb.string_to_object(corbaloc);
                        result = ChatServiceHelper.narrow(reference);
                        if (result == null) {
                            throw unavailable("narrow", null);
                        }
                        remoteService = result;
                    } catch (org.omg.CORBA.SystemException exception) {
                        throw unavailable("resolve", exception);
                    }
                }
            }
        }
        return result;
    }

    private ChatResponse toChatResponse(ChatData chat) {
        return new ChatResponse(chat.id, b64Decode(chat.title), chat.created_at);
    }

    private ChatDetailResponse toChatDetail(ChatDetail detail) {
        List<MessageResponse> messages = new ArrayList<MessageResponse>();
        if (detail.messages != null) {
            for (MessageData message : detail.messages) {
                messages.add(toMessageResponse(message));
            }
        }
        return new ChatDetailResponse(
                detail.chat.id, b64Decode(detail.chat.title), detail.chat.created_at, messages);
    }

    private MessageResponse toMessageResponse(MessageData message) {
        return new MessageResponse(message.id, b64Decode(message.author), b64Decode(message.content), message.created_at);
    }

    private static String b64Encode(String value) {
        if (value == null) {
            return "";
        }
        return Base64.getEncoder().encodeToString(value.getBytes(StandardCharsets.UTF_8));
    }

    private static String b64Decode(String value) {
        if (value == null) {
            return "";
        }
        try {
            return new String(Base64.getDecoder().decode(value), StandardCharsets.UTF_8);
        } catch (IllegalArgumentException exception) {
            return value;
        }
    }

    private static String decodeError(String value) {
        String decoded = b64Decode(value);
        return decoded == null || decoded.trim().isEmpty() ? value : decoded;
    }

    private ApiException unavailable(String operation, org.omg.CORBA.SystemException exception) {
        remoteService = null;
        if (exception != null) {
            LOGGER.log(Level.WARNING, "CORBA {0} failed; clearing cached model stub", operation);
            LOGGER.log(Level.WARNING, "CORBA SystemException detail", exception);
        } else {
            LOGGER.log(Level.WARNING, "CORBA {0} failed: narrowed reference is null", operation);
        }
        return ApiException.internal("Service de chat indisponible");
    }
}
