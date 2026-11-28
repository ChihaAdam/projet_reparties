package com.projetreparties.gateway.error;

import com.projetreparties.gateway.dto.ErrorResponse;

import javax.ws.rs.WebApplicationException;
import javax.ws.rs.core.Response;
import javax.ws.rs.ext.ExceptionMapper;
import javax.ws.rs.ext.Provider;

@Provider
public class WebApplicationExceptionMapper implements ExceptionMapper<WebApplicationException> {
    @Override
    public Response toResponse(WebApplicationException exception) {
        int status = exception.getResponse().getStatus();
        boolean clientError = status >= 400 && status < 500;
        String code = clientError ? ErrorCodes.VALIDATION_ERROR : ErrorCodes.INTERNAL_ERROR;
        String message = clientError ? "Requête invalide" : "Erreur interne";
        return Response.status(status)
                .type(ApiExceptionMapper.JSON_UTF8)
                .entity(new ErrorResponse(code, message))
                .build();
    }
}
