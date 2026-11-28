package com.projetreparties.gateway;

import com.projetreparties.gateway.dto.ErrorResponse;
import com.projetreparties.gateway.error.ApiException;
import com.projetreparties.gateway.error.ApiExceptionMapper;
import com.projetreparties.gateway.error.ErrorCodes;
import org.junit.jupiter.api.Test;

import javax.ws.rs.core.Response;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;

class ErrorMappingTest {
    @Test
    void codesAuthSontTraduitsSelonLeContratRest() {
        assertEquals(401, ErrorCodes.auth(ErrorCodes.INVALID_CREDENTIALS, "").getStatus());
        assertEquals(401, ErrorCodes.auth(ErrorCodes.TOKEN_EXPIRED, "").getStatus());
        assertEquals(409, ErrorCodes.auth(ErrorCodes.EMAIL_ALREADY_EXISTS, "").getStatus());
    }

    @Test
    void codesModelSontTraduitsSelonLeContratRest() {
        assertEquals(403, ErrorCodes.model(ErrorCodes.FORBIDDEN, "").getStatus());
        assertEquals(404, ErrorCodes.model(ErrorCodes.CHAT_NOT_FOUND, "").getStatus());
        assertEquals(502, ErrorCodes.model(ErrorCodes.LLM_ERROR, "").getStatus());
    }

    @Test
    void codeInconnuDevientUneErreurInterneSansDetail() {
        ApiException exception = ErrorCodes.auth("UNEXPECTED", "détail sensible");

        assertEquals(500, exception.getStatus());
        assertEquals(ErrorCodes.INTERNAL_ERROR, exception.getCode());
        assertFalse(exception.getMessage().contains("détail sensible"));
    }

    @Test
    void mapperProduitLeFormatDErreurUnique() {
        Response response = new ApiExceptionMapper().toResponse(ApiException.validation("Champ invalide"));

        assertEquals(400, response.getStatus());
        ErrorResponse body = (ErrorResponse) response.getEntity();
        assertEquals(ErrorCodes.VALIDATION_ERROR, body.getError().getCode());
        assertEquals("Champ invalide", body.getError().getMessage());
    }
}
