package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import java.util.logging.Level;
import java.util.logging.Logger;
import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class WebApplicationExceptionMapper implements ExceptionMapper<WebApplicationException> {
    private static final Logger LOGGER = Logger.getLogger(WebApplicationExceptionMapper.class.getName());

    @Override
    public Response toResponse(WebApplicationException exception) {
        int status = exception.getResponse().getStatus() == 400 ? 400 : 500;
        String code = status == 400 ? ErrorCodes.VALIDATION_ERROR : ErrorCodes.INTERNAL_ERROR;
        String message = status == 400 ? "Requête invalide" : "Erreur interne";
        Level level = status >= 500 ? Level.WARNING : Level.INFO;
        LOGGER.log(level, "WebApplicationException mapped to {0} {1}", new Object[]{status, code});
        return Response.status(status)
                .type(ApiExceptionMapper.JSON_UTF8)
                .entity(new ErrorResponse(code, message))
                .build();
    }
}
